// src/pages/Admin.jsx
import React, { useMemo, useState } from "react";
import { createProduct, deleteProduct, listProducts, updateProduct } from "../data/products";
export default function Admin() {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", price: 0, category: "", offer: false, stock: 0, image: "" });
  const [filter, setFilter] = useState("");
  const products = listProducts();
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return products.filter(p => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [products, filter]);
  function startEdit(p) { setEditingId(p.id); setForm({ name: p.name, price: p.price, category: p.category, offer: !!p.offer, stock: p.stock, image: p.image || "" }); }
  function resetForm() { setEditingId(null); setForm({ name: "", price: 0, category: "", offer: false, stock: 0, image: "" }); }
  function submit(e) {
    e.preventDefault();
    if (editingId) updateProduct(editingId, { ...form, price: Number(form.price), stock: Number(form.stock) });
    else createProduct({ ...form, price: Number(form.price), stock: Number(form.stock) });
    resetForm();
  }
  return (
    <div className="container my-4">
      <h2 className="mb-3">Panel Administrativo</h2>
      <div className="card mb-4">
        <div className="card-body">
          <form className="row g-3" onSubmit={submit}>
            <div className="col-md-4"><label className="form-label">Nombre</label><input className="form-control" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} required /></div>
            <div className="col-md-2"><label className="form-label">Precio</label><input type="number" className="form-control" value={form.price} onChange={e=>setForm({...form, price: e.target.value})} required /></div>
            <div className="col-md-3"><label className="form-label">Categoría</label><input className="form-control" value={form.category} onChange={e=>setForm({...form, category: e.target.value})} required /></div>
            <div className="col-md-1 d-flex align-items-end"><div className="form-check"><input className="form-check-input" type="checkbox" checked={form.offer} onChange={e=>setForm({...form, offer: e.target.checked})} id="offerCheck" /><label className="form-check-label" htmlFor="offerCheck">Oferta</label></div></div>
            <div className="col-md-2"><label className="form-label">Stock</label><input type="number" className="form-control" value={form.stock} onChange={e=>setForm({...form, stock: e.target.value})} required /></div>
            <div className="col-md-6"><label className="form-label">URL Imagen (opcional)</label><input className="form-control" value={form.image} onChange={e=>setForm({...form, image: e.target.value})} /></div>
            <div className="col-12 d-flex gap-2"><button className="btn btn-primary">{editingId ? "Actualizar" : "Crear"}</button>{editingId && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>}</div>
          </form>
        </div>
      </div>
      <div className="mb-3 d-flex"><input className="form-control" placeholder="Filtrar..." value={filter} onChange={(e)=>setFilter(e.target.value)} /></div>
      <div className="table-responsive">
        <table className="table">
          <thead><tr><th>ID</th><th>Nombre</th><th>Precio</th><th>Categoría</th><th>Oferta</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td><td>{p.name}</td><td>${p.price.toLocaleString("es-CL")}</td><td>{p.category}</td><td>{p.offer ? "Sí" : "No"}</td><td>{p.stock}</td>
                <td className="text-end"><div className="btn-group"><button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(p)}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={()=>deleteProduct(p.id)}>Eliminar</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}