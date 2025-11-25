// src/pages/Carrito.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
export default function Carrito() {
  const { itemsDetailed, total, removeFromCart } = useCart();
  return (
    <div className="container my-4">
      <h2 className="mb-3">Carrito</h2>
      {itemsDetailed.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th><th></th></tr></thead>
            <tbody>
              {itemsDetailed.map(it => (
                <tr key={it.id}>
                  <td>{it.name}</td>
                  <td>{it.qty}</td>
                  <td>${it.price.toLocaleString("es-CL")}</td>
                  <td>${it.subtotal.toLocaleString("es-CL")}</td>
                  <td><button className="btn btn-sm btn-outline-danger" onClick={()=>removeFromCart(it.id)}>Quitar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="d-flex justify-content-between align-items-center">
            <h4>Total: ${total.toLocaleString("es-CL")}</h4>
            <Link to="/checkout" className="btn btn-success">Ir a pagar</Link>
          </div>
        </div>
      )}
    </div>
  );
}