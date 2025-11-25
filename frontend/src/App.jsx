// src/App.jsx 
import React, { useEffect, useState, useMemo } from "react";
import "./styles.css";

// Endpoint de tu API (Spring Boot)
const API_URL = "http://localhost:8080/api/products";
const AUTH_URL = "http://localhost:8080/api/auth/login";

// Productos de prueba para que la UI nunca quede vacía
const SEED_PRODUCTS = [
  {
    id: 1,
    name: "Demon Days",
    artist: "Gorillaz",
    type: "CD",
    genre: "Alternative Rock",
    stock: 10,
    price: 12990,
  },
  {
    id: 2,
    name: "Vespertine",
    artist: "Björk",
    type: "Vinilo",
    genre: "Art Pop",
    stock: 5,
    price: 18990,
  },
  {
    id: 3,
    name: "The Colour and the Shape",
    artist: "Foo Fighters",
    type: "CD",
    genre: "Rock",
    stock: 8,
    price: 9990,
  },
  {
    id: 4,
    name: "Selected Ambient Works 85-92",
    artist: "Aphex Twin",
    type: "Vinilo",
    genre: "Ambient / IDM",
    stock: 4,
    price: 17990,
  },
];

// Mapeo simple de producto -> imagen (ajusta rutas según tus imágenes reales)
function getImageForProduct(name, type) {
  const map = {
    "Demon Days": "/imagenes/cd foo figthers.jpeg",
    Vespertine:
      "/imagenes/vinyl-disk-record-music-logo-icon-vinyl-logo-art-icons-and-graphics-vector.jpg",
    "The Colour and the Shape": "/imagenes/eminem cd.jpg",
    "Selected Ambient Works 85-92":
      "/imagenes/Tienda-de-Vinilos-1024x683.jpg",
  };

  if (map[name]) return map[name];

  if ((type || "").toLowerCase() === "vinilo") {
    return "/imagenes/Tienda-de-Vinilos-1024x683.jpg";
  }
  if ((type || "").toLowerCase() === "cassette") {
    return "/imagenes/cassette-tape-icon-vector-illustration-600nw-1406861756.webp";
  }
  return "/imagenes/Discotiendas.jpg";
}

function App() {
  // ======== Productos desde la API ========
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ======== Filtros / buscador ========
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  // ======== Carrito ========
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartMessage, setCartMessage] = useState("");

  // Método de pago / comentario / rating (para checkout)
  const [paymentMethod, setPaymentMethod] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState("5");
  const [checkoutMessage, setCheckoutMessage] = useState("");

  // ======== Usuario (solo frontend + JWT) ========
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("ws_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [jwt, setJwt] = useState(() => {
    try {
      return localStorage.getItem("ws_jwt") || "";
    } catch {
      return "";
    }
  });

  const [authError, setAuthError] = useState("");
  const [authForm, setAuthForm] = useState({
    email: "",
    password: "",
  });

  // ======== Ventas y reseñas (solo frontend, se guardan en localStorage) ========
  const [sales, setSales] = useState(() => {
    try {
      const saved = localStorage.getItem("ws_sales");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem("ws_reviews");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // ======== Modo de vista ========
  // STORE: tienda normal
  // ADMIN: panel admin
  // ROLE_PICKER: pantalla para elegir modo (solo admin)
  // CHECKOUT: pantalla de pago con resumen
  // LOGIN: pantalla de inicio de sesión
  const [mode, setMode] = useState("STORE");

  // ======== Constante de descuento DUOC ========
  const DUOC_DISCOUNT = 0.1; // 10%

  // ---- Cargar productos desde backend (con mapeo + fallback) ----
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Error al cargar productos");

        const raw = await res.json();
        console.log("Respuesta cruda /api/products:", raw);

        // Mapeamos para cubrir nombres en inglés o español
        const mapped = (Array.isArray(raw) ? raw : []).map((p) => {
          const type =
            p.type ||
            p.tipo ||
            (p.tipoProducto && p.tipoProducto.nombre) ||
            "";
          const genre =
            p.genre ||
            p.genero ||
            (p.genero && p.genero.nombre) ||
            "";

          return {
            id: p.id ?? p.idProducto ?? p.productId,
            name: p.name ?? p.nombre ?? "",
            artist: p.artist ?? p.artista ?? "",
            type: type,
            genre: genre,
            stock: p.stock ?? p.cantidad ?? 0,
            price: p.price ?? p.precio ?? 0,
          };
        });

        if (mapped.length > 0) {
          setProducts(mapped);
        } else {
          console.warn(
            "API vacía o sin datos útiles, usando productos de prueba."
          );
          setProducts(SEED_PRODUCTS);
          setError(
            "No hay productos en la API, se muestran productos de prueba."
          );
        }
      } catch (err) {
        console.error("Error cargando productos, usando semilla:", err);
        setProducts(SEED_PRODUCTS);
        setError(
          "No se pudieron cargar los productos desde la API, se muestran productos de prueba."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Guardar usuario / ventas / reseñas en localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem("ws_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("ws_user");
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("ws_sales", JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem("ws_reviews", JSON.stringify(reviews));
  }, [reviews]);

  // ---- Filtro + búsqueda ----
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return products
      .filter((p) =>
        filter === "ALL"
          ? true
          : (p.type || "").toLowerCase() === filter.toLowerCase()
      )
      .filter((p) =>
        !q
          ? true
          : p.name.toLowerCase().includes(q) ||
            (p.artist || "").toLowerCase().includes(q) ||
            (p.genre || "").toLowerCase().includes(q)
      );
  }, [products, filter, query]);

  // ---- Carrito ----
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  const isDuocUser =
    user && user.email && user.email.toLowerCase().includes("duoc");
  const discountAmount = isDuocUser ? cartSubtotal * DUOC_DISCOUNT : 0;
  const cartTotal = cartSubtotal - discountAmount;

  function handleAddToCart(product) {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartMessage(""); // limpiamos mensajes del carrito
  }

  function handleRemoveFromCart(id) {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  }

  function resetCheckoutFields() {
    setPaymentMethod("");
    setComment("");
    setRating("5");
  }

  // ---- Pasar del carrito a la página de checkout ----
  function handleGoToCheckout() {
    setCartMessage("");
    setCheckoutMessage("");

    if (cartItems.length === 0) {
      setCartMessage("Tu carrito está vacío.");
      return;
    }

    if (!user) {
      setCartMessage("Debes iniciar sesión para continuar al pago.");
      return;
    }

    // Todo ok: vamos a la pantalla de checkout
    setMode("CHECKOUT");
    setCartOpen(false);
  }

  // ---- Finalizar compra (desde la pantalla de checkout) ----
  function handleFinalizePurchase() {
    setCheckoutMessage("");

    if (cartItems.length === 0) {
      setCheckoutMessage("Tu carrito está vacío.");
      return;
    }

    if (!paymentMethod) {
      setCheckoutMessage("Selecciona un método de pago.");
      return;
    }

    const now = new Date();
    const saleTotal = cartTotal;
    const sale = {
      id: Date.now(),
      date: now.toISOString(),
      userEmail: user?.email || "invitado",
      total: saleTotal,
      subtotal: cartSubtotal,
      discount: discountAmount,
      paymentMethod,
      items: cartItems,
    };

    // Actualizar stock en el catálogo (solo frontend)
    setProducts((prev) =>
      prev.map((p) => {
        const itemCart = cartItems.find((ci) => ci.id === p.id);
        if (!itemCart) return p;
        const newStock = (p.stock || 0) - itemCart.quantity;
        return { ...p, stock: newStock < 0 ? 0 : newStock };
      })
    );

    // Guardamos la venta
    setSales((prev) => [...prev, sale]);

    // Si hay comentario o rating, guardamos reseña
    if (comment.trim() || rating) {
      const review = {
        id: Date.now(),
        date: now.toISOString(),
        userEmail: user?.email || "invitado",
        rating: Number(rating),
        comment: comment.trim(),
      };
      setReviews((prev) => [...prev, review]);
    }

    // Limpiar carrito y campos
    setCartItems([]);
    resetCheckoutFields();

    setCheckoutMessage("✅ Compra realizada con éxito. ¡Gracias por tu compra!");
  }

  // ---- Auth frontend + JWT ----
  function handleChangeAuthField(e) {
    const { name, value } = e.target;
    setAuthForm((f) => ({ ...f, [name]: value }));
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");

    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password.trim();

    if (!email || !password) {
      setAuthError("Completa correo y contraseña.");
      return;
    }

    // Mapeo simple de correo -> usuario backend
    // admin@duoc.cl    -> username "admin"
    // vendedor@duoc.cl -> username "vendedor"
    // cualquier otro   -> username "cliente"
    let backendUsername;
    if (email === "admin@duoc.cl") {
      backendUsername = "admin";
    } else if (email === "vendedor@duoc.cl") {
      backendUsername = "vendedor";
    } else {
      backendUsername = "cliente";
    }

    try {
      const res = await fetch(AUTH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: backendUsername,
          password: password,
        }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          setAuthError("Credenciales inválidas.");
        } else {
          setAuthError("Error al autenticar. Código " + res.status);
        }
        return;
      }

      const data = await res.json();
      const token = data.token;

      // Guardar token en estado y localStorage
      setJwt(token);
      try {
        localStorage.setItem("ws_jwt", token);
      } catch {}

      // Definir rol que usará el frontend
      let role;
      if (backendUsername === "admin") {
        role = "ADMIN";
      } else if (backendUsername === "vendedor") {
        role = "VENDEDOR";
      } else {
        role = email.includes("duoc") ? "CLIENTE_DUOC" : "CLIENTE";
      }

      const newUser = {
        email,
        role,
        name:
          backendUsername === "admin"
            ? "Administrador"
            : backendUsername === "vendedor"
            ? "Vendedor"
            : "Cliente",
      };

      setUser(newUser);
      try {
        localStorage.setItem("ws_user", JSON.stringify(newUser));
      } catch {}

      // Si es admin, mostramos la pantalla de elección de rol
      if (role === "ADMIN") {
        setMode("ROLE_PICKER");
      } else {
        setMode("STORE");
      }

      setAuthError("");
    } catch (err) {
      console.error("Error al llamar a /api/auth/login", err);
      setAuthError(
        "No se pudo conectar con el servidor. Asegúrate de que el backend esté ejecutándose."
      );
    }
  }

  function handleRegister(e) {
    e.preventDefault();
    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password.trim();

    if (!email || !password) {
      setAuthError("Completa correo y contraseña.");
      return;
    }

    setUser({
      email,
      name: email.split("@")[0],
      role: email.includes("duoc") ? "CLIENTE_DUOC" : "CLIENTE",
    });
    setMode("STORE");
    setAuthError("");
  }

  function handleLogout() {
    setUser(null);
    setCartItems([]);
    setMode("STORE");
    setJwt("");
    try {
      localStorage.removeItem("ws_jwt");
    } catch {}
  }

  // ========= Helper: saber si es admin =========
  const isAdmin =
    user && user.role && user.role.toUpperCase() === "ADMIN";

  // ========== VISTAS PRINCIPALES EN <main> ==========

  // Pantalla para elegir modo después de loguearse como admin
  function renderRolePicker() {
    return (
      <main style={{ padding: "2rem 1rem" }}>
        <section
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            background: "#111318",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 10px 24px rgba(0,0,0,0.6)",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
            ¿Cómo deseas entrar?
          </h2>
          <p style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>
            Has iniciado sesión como <strong>administrador</strong>. Elige si
            quieres ver la tienda como usuario normal o ir directamente al{" "}
            <strong>panel de administración</strong>.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            <div
              style={{
                background: "#191c24",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>Entrar como usuario</h3>
              <p style={{ fontSize: "0.9rem" }}>
                Verás la tienda como un cliente normal: podrás explorar el
                catálogo, usar el carrito y simular compras.
              </p>
              <button
                style={{
                  marginTop: "0.5rem",
                  padding: "0.5rem 0.9rem",
                  borderRadius: "999px",
                  border: "none",
                  background: "#333",
                  color: "#fff",
                  cursor: "pointer",
                }}
                onClick={() => setMode("STORE")}
              >
                Ir a la tienda
              </button>
            </div>

            <div
              style={{
                background: "#191c24",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>Entrar como administrador</h3>
              <p style={{ fontSize: "0.9rem" }}>
                Podrás revisar las ventas realizadas desde el frontend, el total
                vendido, reseñas de clientes y el listado de productos.
              </p>
              <button
                style={{
                  marginTop: "0.5rem",
                  padding: "0.5rem 0.9rem",
                  borderRadius: "999px",
                  border: "none",
                  background: "#0a7f4f",
                  color: "#fff",
                  cursor: "pointer",
                }}
                onClick={() => setMode("ADMIN")}
              >
                Ir al panel admin
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  // Panel de administración (solo frontend)
  function renderAdminPanel() {
    const totalVentas = sales.reduce((acc, s) => acc + (s.total || 0), 0);
    const clientesUnicos = new Set(
      sales.map((s) => s.userEmail || "desconocido")
    );
    const totalResenas = reviews.length;

    return (
      <main style={{ padding: "2rem 1rem" }}>
        <section
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
            color: "#fff",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
            Panel de administración
          </h2>
          <p style={{ fontSize: "0.9rem", marginBottom: "1.5rem" }}>
            Información de ventas y reseñas generadas desde el frontend. Para la
            rúbrica, las operaciones CRUD reales y la seguridad las muestras
            con <strong>Postman</strong> y <strong>Swagger</strong>.
          </p>

          {/* Resumen */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div
              style={{
                background: "#111318",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h4 style={{ margin: 0, marginBottom: "0.4rem" }}>Ventas</h4>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Total de ventas: <strong>{sales.length}</strong>
              </p>
            </div>
            <div
              style={{
                background: "#111318",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h4 style={{ margin: 0, marginBottom: "0.4rem" }}>
                Dinero total
              </h4>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                ${totalVentas.toLocaleString("es-CL")}
              </p>
            </div>
            <div
              style={{
                background: "#111318",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h4 style={{ margin: 0, marginBottom: "0.4rem" }}>Clientes</h4>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Clientes únicos: <strong>{clientesUnicos.size}</strong>
              </p>
            </div>
            <div
              style={{
                background: "#111318",
                borderRadius: "10px",
                padding: "1rem",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <h4 style={{ margin: 0, marginBottom: "0.4rem" }}>Reseñas</h4>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Total de reseñas: <strong>{totalResenas}</strong>
              </p>
            </div>
          </div>

          {/* Tabla de ventas */}
          <h3 style={{ marginBottom: "0.5rem" }}>Ventas registradas</h3>
          <div
            style={{
              maxHeight: "220px",
              overflow: "auto",
              marginBottom: "1.5rem",
              background: "#fff",
              color: "#111",
              borderRadius: "8px",
              padding: "8px",
              fontSize: "0.85rem",
            }}
          >
            {sales.length === 0 ? (
              <p style={{ margin: 0 }}>Aún no hay ventas registradas.</p>
            ) : (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Fecha</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Usuario</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>
                      Método de pago
                    </th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr key={s.id}>
                      <td>
                        {new Date(s.date).toLocaleString("es-CL", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>{s.userEmail}</td>
                      <td>{s.paymentMethod}</td>
                      <td>${(s.total || 0).toLocaleString("es-CL")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Tabla de reseñas */}
          <h3 style={{ marginBottom: "0.5rem" }}>Reseñas</h3>
          <div
            style={{
              maxHeight: "220px",
              overflow: "auto",
              marginBottom: "1.5rem",
              background: "#fff",
              color: "#111",
              borderRadius: "8px",
              padding: "8px",
              fontSize: "0.85rem",
            }}
          >
            {reviews.length === 0 ? (
              <p style={{ margin: 0 }}>Aún no hay reseñas.</p>
            ) : (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Fecha</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Usuario</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Nota</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>
                      Comentario
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r) => (
                    <tr key={r.id}>
                      <td>
                        {new Date(r.date).toLocaleString("es-CL", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>{r.userEmail}</td>
                      <td>{r.rating}</td>
                      <td>{r.comment || "(sin comentario)"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Productos (desde la API o semilla) */}
          <h3 style={{ marginBottom: "0.5rem" }}>
            Productos (desde API / semilla)
          </h3>
          <div
            style={{
              maxHeight: "220px",
              overflow: "auto",
              background: "#fff",
              color: "#111",
              borderRadius: "8px",
              padding: "8px",
              fontSize: "0.85rem",
            }}
          >
            {products.length === 0 ? (
              <p style={{ margin: 0 }}>No hay productos cargados.</p>
            ) : (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ borderBottom: "1px solid #ccc" }}>ID</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Nombre</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>
                      Artista
                    </th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Tipo</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Género</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Precio</th>
                    <th style={{ borderBottom: "1px solid #ccc" }}>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.artist}</td>
                      <td>{p.type}</td>
                      <td>{p.genre}</td>
                      <td>${p.price.toLocaleString("es-CL")}</td>
                      <td>{p.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    );
  }

  // Tienda normal (banner, categorías, productos)
  function renderStore() {
    return (
      <main>
        {/* BANNER */}
        <section id="inicio" className="banner">
          <img src="/imagenes/Discotiendas.jpg" alt="Banner White Symphony" />
          <div className="overlay">
            <h2>Bienvenidos a White Symphony</h2>
            <p>
              Tu tienda de música en formato físico: CDs, vinilos y cassettes,
              conectada a tu API de Spring Boot.
            </p>
          </div>
        </section>

        {/* CATEGORÍAS */}
        <section id="categorias" className="categorias">
          <h2 className="titulo-seccion">Categorías</h2>
          <div className="cat-grid">
            <div className="cat-card">
              <img src="/imagenes/cd.png" alt="CDs" />
              <h3>CDs</h3>
              <p>Álbumes clásicos y modernos en formato compacto.</p>
            </div>
            <div className="cat-card">
              <img
                src="/imagenes/Tienda-de-Vinilos-1024x683.jpg"
                alt="Vinilos"
              />
              <h3>Vinilos</h3>
              <p>Sonido cálido y coleccionable para verdaderos fans.</p>
            </div>
            <div className="cat-card">
              <img
                src="/imagenes/cassette-tape-icon-vector-illustration-600nw-1406861756.webp"
                alt="Cassettes"
              />
              <h3>Cassettes</h3>
              <p>Formato retro para los más nostálgicos.</p>
            </div>
          </div>
        </section>

        {/* CATÁLOGO PRINCIPAL */}
        <section className="productos" id="productos">
          <h2 className="titulo-seccion">Catálogo</h2>

          {/* Filtros */}
          <div style={{ marginBottom: "1rem", textAlign: "center" }}>
            <button
              onClick={() => setFilter("ALL")}
              style={{
                marginRight: "0.5rem",
                padding: "0.4rem 0.8rem",
                borderRadius: "999px",
                border: "1px solid #111",
                background: filter === "ALL" ? "#111" : "transparent",
                color: filter === "ALL" ? "#fff" : "#111",
                cursor: "pointer",
              }}
            >
              Todos
            </button>
            <button
              onClick={() => setFilter("CD")}
              style={{
                marginRight: "0.5rem",
                padding: "0.4rem 0.8rem",
                borderRadius: "999px",
                border: "1px solid #111",
                background: filter === "CD" ? "#111" : "transparent",
                color: filter === "CD" ? "#fff" : "#111",
                cursor: "pointer",
              }}
            >
              CDs
            </button>
            <button
              onClick={() => setFilter("Vinilo")}
              style={{
                padding: "0.4rem 0.8rem",
                borderRadius: "999px",
                border: "1px solid #111",
                background: filter === "Vinilo" ? "#111" : "transparent",
                color: filter === "Vinilo" ? "#fff" : "#111",
                cursor: "pointer",
              }}
            >
              Vinilos
            </button>
          </div>

          {/* Buscador */}
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <input
              type="text"
              placeholder="Buscar por nombre, artista o género..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: "100%",
                maxWidth: "380px",
                padding: "0.5rem 0.8rem",
                borderRadius: "999px",
                border: "1px solid #ccc",
              }}
            />
          </div>

          {loading && <p>Cargando productos...</p>}
          {error && <p style={{ color: "red" }}>{error}</p>}

          {/* GRID DE PRODUCTOS */}
          {!loading && !error && (
            <div className="grid">
              {filtered.map((p) => {
                const img = getImageForProduct(p.name, p.type);
                return (
                  <div key={p.id} className="card">
                    <img src={img} alt={p.name} />
                    <h3>{p.name}</h3>
                    <p>{p.artist}</p>
                    <p>${p.price.toLocaleString("es-CL")}</p>
                    <p>Stock: {p.stock}</p>
                    <button onClick={() => handleAddToCart(p)}>
                      Agregar al carrito
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Volver arriba */}
          <div className="ver-mas">
            <a href="#inicio">Volver al inicio</a>
          </div>
        </section>
      </main>
    );
  }

  // ✅ PANTALLA DE CHECKOUT
  function renderCheckout() {
    return (
      <main style={{ padding: "2rem 1rem" }}>
        <section
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            background: "#fff",
            color: "#111",
            borderRadius: "12px",
            padding: "1.5rem",
            boxShadow: "0 10px 24px rgba(0,0,0,0.15)",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
            Resumen de compra
          </h2>
          <p style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>
            Revisa los productos que vas a comprar, el total a pagar, selecciona
            el método de pago y deja tu reseña si lo deseas.
          </p>

          {/* Lista de productos del carrito */}
          {cartItems.length === 0 ? (
            <p style={{ marginTop: "1rem" }}>
              No hay productos en tu carrito.
              <br />
              <button
                style={{
                  marginTop: "0.5rem",
                  padding: "0.4rem 0.9rem",
                  borderRadius: "999px",
                  border: "none",
                  background: "#111",
                  color: "#fff",
                  cursor: "pointer",
                }}
                onClick={() => setMode("STORE")}
              >
                Volver a la tienda
              </button>
            </p>
          ) : (
            <>
              <div
                style={{
                  maxHeight: "220px",
                  overflowY: "auto",
                  marginBottom: "1rem",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  padding: "0.75rem",
                  fontSize: "0.9rem",
                }}
              >
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.4rem",
                      borderBottom: "1px solid #eee",
                      paddingBottom: "0.3rem",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{item.name}</div>
                      <div style={{ fontSize: "0.8rem", color: "#555" }}>
                        {item.artist} · {item.type}
                      </div>
                    </div>
                    <div style={{ minWidth: "90px", textAlign: "right" }}>
                      <div>
                        x{item.quantity} · $
                        {item.price.toLocaleString("es-CL")}
                      </div>
                      <div style={{ fontWeight: 600 }}>
                        $
                        {(item.price * item.quantity).toLocaleString("es-CL")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Resumen total y descuento */}
              <div
                style={{
                  borderTop: "1px solid #ddd",
                  paddingTop: "0.5rem",
                  marginBottom: "1rem",
                  fontSize: "0.9rem",
                }}
              >
                <p style={{ margin: 0 }}>
                  Subtotal: ${cartSubtotal.toLocaleString("es-CL")}
                </p>
                {isDuocUser && (
                  <p style={{ margin: 0 }}>
                    Descuento DUOC (10%): -
                    {discountAmount.toLocaleString("es-CL")}
                  </p>
                )}
                <p style={{ margin: "0.3rem 0 0" }}>
                  <strong>
                    Total a pagar: ${cartTotal.toLocaleString("es-CL")}
                  </strong>
                </p>
              </div>

              {/* Método de pago */}
              <div style={{ marginBottom: "1rem", fontSize: "0.9rem" }}>
                <label>Método de pago:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{
                    width: "100%",
                    marginTop: "4px",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                  }}
                >
                  <option value="">Seleccionar...</option>
                  <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                  <option value="Tarjeta de débito">Tarjeta de débito</option>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Efectivo">Efectivo</option>
                </select>
              </div>

              {/* Reseña y estrellas */}
              <div style={{ marginBottom: "1rem", fontSize: "0.9rem" }}>
                <label style={{ display: "block", marginBottom: "4px" }}>
                  ¿Cómo calificarías tu experiencia?
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  style={{
                    width: "100%",
                    marginBottom: "6px",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                  }}
                >
                  <option value="5">⭐⭐⭐⭐⭐ (5 - Excelente)</option>
                  <option value="4">⭐⭐⭐⭐ (4 - Bueno)</option>
                  <option value="3">⭐⭐⭐ (3 - Aceptable)</option>
                  <option value="2">⭐⭐ (2 - Malo)</option>
                  <option value="1">⭐ (1 - Muy malo)</option>
                </select>

                <label style={{ display: "block", marginBottom: "4px" }}>
                  Reseña (opcional):
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid #ccc",
                  }}
                  placeholder="Escribe tu opinión sobre el servicio..."
                />
              </div>

              {/* Botones de acción */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                }}
              >
                <button
                  style={{
                    flex: 1,
                    padding: "0.5rem 0",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    background: "#f5f5f5",
                    cursor: "pointer",
                  }}
                  onClick={() => setMode("STORE")}
                >
                  Seguir comprando
                </button>
                <button
                  style={{
                    flex: 1,
                    padding: "0.5rem 0",
                    borderRadius: "8px",
                    border: "none",
                    background: "#111",
                    color: "#fff",
                    cursor: "pointer",
                  }}
                  onClick={handleFinalizePurchase}
                >
                  Confirmar pago
                </button>
              </div>

              {checkoutMessage && (
                <p
                  style={{
                    marginTop: "0.7rem",
                    fontSize: "0.9rem",
                    color: checkoutMessage.startsWith("✅")
                      ? "#0a7f4f"
                      : "#c1121f",
                  }}
                >
                  {checkoutMessage}
                </p>
              )}
            </>
          )}
        </section>
      </main>
    );
  }

  // ✅ PANTALLA DE LOGIN (para admin y cliente)
  function renderLoginPage() {
    return (
      <main style={{ padding: "2rem 1rem" }}>
        <section
          style={{
            maxWidth: "480px",
            margin: "0 auto",
            background: "#fff",
            color: "#111",
            borderRadius: "12px",
            padding: "1.5rem 1.8rem",
            boxShadow: "0 10px 24px rgba(0,0,0,0.15)",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "0.5rem" }}>
            Iniciar sesión
          </h2>
          <p style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>
            Puedes entrar como <strong>cliente</strong> o como{" "}
            <strong>administrador</strong>.
          </p>
          <ul
            style={{
              fontSize: "0.8rem",
              marginTop: 0,
              marginBottom: "1rem",
              paddingLeft: "1.2rem",
            }}
          >
            <li>
              <strong>Admin:</strong> correo{" "}
              <code>admin@duoc.cl</code> / clave <code>admin123</code>.
            </li>
            <li>
              <strong>Cliente DUOC:</strong> cualquier correo que incluya{" "}
              <code>@duoc.cl</code> obtiene 10% de descuento.
            </li>
            <li>
              <strong>Cliente normal:</strong> cualquier otro correo.
            </li>
          </ul>

          <form onSubmit={handleLogin}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Correo
            </label>
            <input
              type="email"
              name="email"
              value={authForm.email}
              onChange={handleChangeAuthField}
              style={{
                width: "100%",
                padding: "8px 10px",
                marginBottom: "8px",
                borderRadius: "6px",
                border: "1px solid #ccc",
              }}
            />
            <label style={{ display: "block", marginBottom: "4px" }}>
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              value={authForm.password}
              onChange={handleChangeAuthField}
              style={{
                width: "100%",
                padding: "8px 10px",
                marginBottom: "10px",
                borderRadius: "6px",
                border: "1px solid #ccc",
              }}
            />

            <button
              type="submit"
              style={{
                width: "100%",
                padding: "8px 0",
                borderRadius: "8px",
                border: "none",
                background: "#111",
                color: "#fff",
                cursor: "pointer",
                marginBottom: "8px",
              }}
            >
              Entrar
            </button>
          </form>

          <hr style={{ margin: "12px 0" }} />

          <p style={{ marginBottom: "6px", fontSize: "0.9rem" }}>
            ¿No tienes cuenta? Puedes registrarte rápido como cliente:
          </p>
          <form onSubmit={handleRegister}>
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "8px 0",
                borderRadius: "8px",
                border: "none",
                background: "#555",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Crear cuenta rápida
            </button>
          </form>

          {authError && (
            <p
              style={{
                marginTop: "8px",
                color: "#c1121f",
                fontSize: "0.85rem",
              }}
            >
              {authError}
            </p>
          )}

          <button
            style={{
              marginTop: "10px",
              width: "100%",
              padding: "6px 0",
              borderRadius: "8px",
              border: "1px solid #ccc",
              background: "#f5f5f5",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
            onClick={() => setMode("STORE")}
          >
            Volver a la tienda sin iniciar sesión
          </button>
        </section>
      </main>
    );
  }

  // ========== RENDER PRINCIPAL ==========

  return (
    <div className="ws-root">
      {/* HEADER (con carrito + login / logout / admin) */}
      <header className="ws-header">
        <div className="ws-header-left">
          <span className="ws-logo">WHITE SYMPHONY</span>
          <nav className="ws-nav">
            <a href="#inicio">Inicio</a>
            <a href="#categorias">Categorías</a>
            <a href="#productos">Productos</a>

            {isAdmin && (
              <button
                type="button"
                className="ws-btn-outline"
                onClick={() => setMode("ADMIN")}
                style={{ marginLeft: "0.5rem" }}
              >
                Panel admin
              </button>
            )}
          </nav>
        </div>

        <div className="ws-header-right">
          {/* Botón Carrito */}
          <button
            className="ws-btn-outline"
            onClick={() => setCartOpen((o) => !o)}
          >
            Carrito ({cartCount})
          </button>

          {/* Zona usuario / login */}
          {user ? (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                fontSize: "0.85rem",
              }}
            >
              <span>
                Hola, <strong>{user.name}</strong> ({user.role})
              </span>

              {user.role === "ADMIN" && (
                <>
                  <button
                    className="ws-btn-outline"
                    onClick={() => setMode("ADMIN")}
                  >
                    Panel admin
                  </button>
                  <button
                    className="ws-btn-outline"
                    onClick={() => setMode("STORE")}
                  >
                    Ver tienda
                  </button>
                </>
              )}

              <button className="btn-logout" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </div>
          ) : (
            <button
              className="ws-btn-main"
              onClick={() => setMode("LOGIN")}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </header>

      {/* PANEL LATERAL DE CARRITO (solo resumen + botón Pagar + Cerrar) */}
      <div className={`cart-panel ${cartOpen ? "open" : ""}`}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.75rem",
          }}
        >
          <h3 style={{ margin: 0 }}>Carrito</h3>
          <button
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: "1.1rem",
            }}
            onClick={() => setCartOpen(false)}
          >
            ✕
          </button>
        </div>

        {cartItems.length === 0 ? (
          <p>Tu carrito está vacío</p>
        ) : (
          <>
            <div
              id="cart-items"
              style={{
                maxHeight: "220px",
                overflowY: "auto",
                marginBottom: "0.75rem",
              }}
            >
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "0.4rem",
                    borderBottom: "1px solid #eee",
                    paddingBottom: "0.3rem",
                    fontSize: "0.9rem",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "#555" }}>
                      ${item.price.toLocaleString("es-CL")} c/u
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      marginRight: "6px",
                    }}
                  >
                    <button
                      style={{
                        width: "22px",
                        height: "22px",
                        borderRadius: "50%",
                        border: "1px solid #ccc",
                        background: "#f8f8f8",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        setCartItems((prev) =>
                          prev
                            .map((i) =>
                              i.id === item.id
                                ? { ...i, quantity: i.quantity - 1 }
                                : i
                            )
                            .filter((i) => i.quantity > 0)
                        )
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      style={{
                        width: "22px",
                        height: "22px",
                        borderRadius: "50%",
                        border: "1px solid #ccc",
                        background: "#f8f8f8",
                        cursor: "pointer",
                      }}
                      onClick={() =>
                        setCartItems((prev) =>
                          prev.map((i) =>
                            i.id === item.id
                              ? { ...i, quantity: i.quantity + 1 }
                              : i
                          )
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <div style={{ textAlign: "right", minWidth: "80px" }}>
                    <div>
                      $
                      {(item.price * item.quantity).toLocaleString("es-CL")}
                    </div>
                    <button
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#c1121f",
                        cursor: "pointer",
                        fontSize: "0.75rem",
                        padding: 0,
                      }}
                      onClick={() => handleRemoveFromCart(item.id)}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen */}
            <div
              style={{
                borderTop: "1px solid #ddd",
                paddingTop: "0.5rem",
                marginBottom: "0.5rem",
                fontSize: "0.9rem",
              }}
            >
              <p style={{ margin: 0 }}>
                Subtotal: ${cartSubtotal.toLocaleString("es-CL")}
              </p>
              {isDuocUser && (
                <p style={{ margin: 0 }}>
                  Descuento DUOC (10%): -
                  {discountAmount.toLocaleString("es-CL")}
                </p>
              )}
              <p style={{ margin: "0.3rem 0 0" }}>
                <strong>Total: ${cartTotal.toLocaleString("es-CL")}</strong>
              </p>
            </div>

            {/* Botón Pagar → va a la pantalla de checkout */}
            <button
              style={{
                width: "100%",
                padding: "0.5rem 0",
                borderRadius: "8px",
                border: "none",
                background: "#111",
                color: "#fff",
                cursor: "pointer",
                marginBottom: "0.3rem",
              }}
              onClick={handleGoToCheckout}
            >
              Pagar
            </button>
          </>
        )}

        {cartMessage && (
          <p
            style={{
              marginTop: "0.4rem",
              fontSize: "0.85rem",
              color: "#c1121f",
            }}
          >
            {cartMessage}
          </p>
        )}
      </div>

      {/* MAIN según modo */}
      {mode === "LOGIN"
        ? renderLoginPage()
        : user && user.role === "ADMIN" && mode === "ROLE_PICKER"
        ? renderRolePicker()
        : mode === "ADMIN"
        ? renderAdminPanel()
        : mode === "CHECKOUT"
        ? renderCheckout()
        : renderStore()}
    </div>
  );
}

export default App;
