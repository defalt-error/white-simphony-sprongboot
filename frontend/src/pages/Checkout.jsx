// src/pages/Checkout.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
export default function Checkout() {
  const { user, setUser, total, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const canSubmit = total > 0 && user.name && user.email && user.address && user.city;
  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true);
    setTimeout(() => {
      setLoading(false); const ok = Math.random() > 0.2;
      if (ok) { clearCart(); navigate("/compra-exitosa", { state: { amount: total } }); }
      else { navigate("/compra-fallida"); }
    }, 800);
  }
  return (
    <div className="container my-4">
      <h2 className="mb-3">Checkout</h2>
      <form className="row g-3" onSubmit={handleSubmit}>
        <div className="col-md-6">
          <label className="form-label">Nombre</label>
          <input className="form-control" value={user.name} onChange={e=>setUser({...user, name: e.target.value})} required />
        </div>
        <div className="col-md-6">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" value={user.email} onChange={e=>setUser({...user, email: e.target.value})} required />
        </div>
        <div className="col-md-8">
          <label className="form-label">Dirección</label>
          <input className="form-control" value={user.address} onChange={e=>setUser({...user, address: e.target.value})} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Ciudad</label>
          <input className="form-control" value={user.city} onChange={e=>setUser({...user, city: e.target.value})} required />
        </div>
        <div className="col-12 d-flex justify-content-between align-items-center">
          <div>Total a pagar: <strong>${total.toLocaleString("es-CL")}</strong></div>
          <button disabled={!canSubmit || loading} className="btn btn-primary">{loading ? "Procesando..." : "Confirmar pago"}</button>
        </div>
      </form>
    </div>
  );
}