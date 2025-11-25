// src/data/products.js
const STORAGE_KEY = "ws_products_v1";
const API_URL = "/api/products";

// Semilla para que la UI nunca quede vacía
const seedProducts = [
  {
    id: 1,
    name: "Demon Days",
    price: 10990,
    category: "CD",
    stock: 12,
    offer: true,
    image: "/imagenes/cd foo figthers.jpeg",
  },
  {
    id: 2,
    name: "Vespertine",
    price: 24990,
    category: "Vinilo",
    stock: 5,
    offer: false,
    image:
      "/imagenes/vinyl-disk-record-music-logo-icon-vinyl-logo-art-icons-and-graphics-vector.jpg",
  },
  {
    id: 3,
    name: "The Colour and the Shape",
    price: 9990,
    category: "CD",
    stock: 8,
    offer: true,
    image: "/imagenes/eminem cd.jpg",
  },
  {
    id: 4,
    name: "Selected Ambient Works 85-92",
    price: 17990,
    category: "Vinilo",
    stock: 3,
    offer: false,
    image: "/imagenes/Tienda-de-Vinilos-1024x683.jpg",
  },
];

let memoryProducts = null;

// ---------- helpers de cache ----------
function cacheSet(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
function cacheGet() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function ensureLoaded() {
  if (memoryProducts) return;
  const cached = cacheGet();
  if (cached && Array.isArray(cached) && cached.length > 0) {
    memoryProducts = cached;
    return;
  }
  // Si no hay cache, usamos semilla
  memoryProducts = seedProducts.slice();
  cacheSet(memoryProducts);
}

// ---------- elección de imagen ----------
function imageForProduct(name, typeOrCat) {
  const key = (name || "").toLowerCase();

  if (key.includes("demon days")) {
    return "/imagenes/cd foo figthers.jpeg";
  }
  if (key.includes("vespertine")) {
    return "/imagenes/vinyl-disk-record-music-logo-icon-vinyl-logo-art-icons-and-graphics-vector.jpg";
  }
  if (key.includes("colour and the shape")) {
    return "/imagenes/eminem cd.jpg";
  }
  if (key.includes("selected ambient works")) {
    return "/imagenes/Tienda-de-Vinilos-1024x683.jpg";
  }

  const t = (typeOrCat || "").toLowerCase();
  if (t === "cd") return "/imagenes/cd.png";
  if (t === "vinilo")
    return "/imagenes/Tienda-de-Vinilos-1024x683.jpg";
  if (t === "cassette") {
    return "/imagenes/cassette-tape-icon-vector-illustration-600nw-1406861756.webp";
  }

  // genérico
  return "/imagenes/Discotiendas.jpg";
}

// ---------- mapeo desde backend ----------
function mapFromApi(p) {
  const category = p.type || p.category || "Otro";
  return {
    id: p.id,
    name: p.name,
    artist: p.artist,
    category,
    genre: p.genre,
    stock: p.stock ?? 0,
    price: p.price ?? 0,
    offer: !!p.offer,
    image: p.image || imageForProduct(p.name, category),
  };
}

// ---------- sincronización con backend (se llama una vez desde App.jsx) ----------
export async function syncProductsFromBackend() {
  try {
    const r = await fetch(API_URL);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    const mapped = Array.isArray(data) ? data.map(mapFromApi) : [];
    if (mapped.length > 0) {
      memoryProducts = mapped;
      cacheSet(memoryProducts);
    } else {
      ensureLoaded();
    }
  } catch (e) {
    // Si falla, nos quedamos con lo que haya (cache o seed)
    ensureLoaded();
  }
}

// ---------- API síncrona para el resto de la app ----------

export function listProducts() {
  ensureLoaded();
  return memoryProducts;
}

export function getProduct(id) {
  return (
    listProducts().find((p) => String(p.id) === String(id)) || null
  );
}

// Estas 3 funciones siguen la firma original, pero primero intentan usar el backend
// y SIEMPRE actualizan memoria + localStorage para que Admin/Carrito vean cambios.

export async function createProduct(newItem) {
  // Objeto base
  const base = {
    name: newItem.name,
    artist: newItem.artist || "",
    type: newItem.category || newItem.type || "Otro",
    genre: newItem.genre || "General",
    stock: Number(newItem.stock || 0),
    price: Number(newItem.price || 0),
    offer: !!newItem.offer,
  };

  try {
    const r = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(base),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const created = mapFromApi(await r.json());
    ensureLoaded();
    memoryProducts = [...memoryProducts, created];
    cacheSet(memoryProducts);
    return created;
  } catch {
    // Modo offline/local
    ensureLoaded();
    const nextId =
      Math.max(0, ...memoryProducts.map((p) => Number(p.id) || 0)) +
      1;
    const local = {
      id: nextId,
      name: newItem.name,
      price: Number(newItem.price || 0),
      category: newItem.category || newItem.type || "Otro",
      stock: Number(newItem.stock || 0),
      offer: !!newItem.offer,
      image:
        newItem.image ||
        imageForProduct(newItem.name, newItem.category || newItem.type),
    };
    memoryProducts = [...memoryProducts, local];
    cacheSet(memoryProducts);
    return local;
  }
}

export async function updateProduct(id, updates) {
  const body = {
    name: updates.name,
    artist: updates.artist,
    type: updates.category || updates.type,
    genre: updates.genre,
    stock: Number(updates.stock),
    price: Number(updates.price),
    offer: !!updates.offer,
  };

  try {
    const r = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const updated = mapFromApi(await r.json());
    ensureLoaded();
    memoryProducts = memoryProducts.map((p) =>
      p.id === updated.id ? updated : p
    );
    cacheSet(memoryProducts);
    return updated;
  } catch {
    // Modo offline/local
    ensureLoaded();
    const idx = memoryProducts.findIndex(
      (p) => String(p.id) === String(id)
    );
    if (idx === -1) return null;
    const prev = memoryProducts[idx];
    const updated = {
      ...prev,
      ...updates,
      image:
        updates.image ||
        prev.image ||
        imageForProduct(
          updates.name || prev.name,
          updates.category || prev.category
        ),
    };
    memoryProducts = [
      ...memoryProducts.slice(0, idx),
      updated,
      ...memoryProducts.slice(idx + 1),
    ];
    cacheSet(memoryProducts);
    return updated;
  }
}

export async function deleteProduct(id) {
  try {
    const r = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    ensureLoaded();
    memoryProducts = memoryProducts.filter(
      (p) => String(p.id) !== String(id)
    );
    cacheSet(memoryProducts);
    return true;
  } catch {
    ensureLoaded();
    const next = memoryProducts.filter(
      (p) => String(p.id) !== String(id)
    );
    const removed = next.length !== memoryProducts.length;
    if (removed) {
      memoryProducts = next;
      cacheSet(memoryProducts);
    }
    return removed;
  }
}

// ---------- helpers para otras páginas ----------

export function listCategories() {
  const items = listProducts();
  return [...new Set(items.map((p) => p.category))].sort();
}

export function listOffers() {
  const items = listProducts();
  return items.filter((p) => !!p.offer);
}
