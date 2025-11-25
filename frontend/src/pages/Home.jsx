// src/pages/Home.jsx
import React, { useMemo, useState } from "react";
import { listProducts, listCategories } from "../data/products";
import ProductList from "../components/ProductList";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";

export default function Home() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const products = listProducts();
  const categories = listCategories();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQ = !q || p.name.toLowerCase().includes(q);
      const matchesC = !cat || p.category === cat;
      return matchesQ && matchesC;
    });
  }, [products, query, cat]);

  return (
    <>
      {/* 🔽 Banner con fondo Discotiendas (usa .hero-ws del CSS) */}
      <section className="hero-ws d-flex align-items-center">
        <div className="container text-center">
          <div className="hero-overlay mx-auto">
            <h1 className="hero-title">¡Bienvenidos a White Symphony!</h1>
            <p className="hero-subtitle">
              Encuentra tus discos favoritos en CD, Vinilo y Cassette a precios excelentes
            </p>
          </div>
        </div>
      </section>

      {/* 🔽 Zona de búsqueda + filtros + productos */}
      <div className="container my-4">
        <div className="d-flex gap-2 mb-3">
          <div className="flex-grow-1">
            <SearchBar query={query} setQuery={setQuery} />
          </div>
          <div style={{ minWidth: 220 }}>
            <CategoryFilter
              categories={categories}
              selected={cat}
              onChange={setCat}
            />
          </div>
        </div>
        <ProductList products={filtered} />
      </div>
    </>
  );
}
