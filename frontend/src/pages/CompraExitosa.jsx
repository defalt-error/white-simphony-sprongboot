// src/pages/CompraExitosa.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
export default function CompraExitosa() {
  const { state } = useLocation();
  return (
    <div className="container my-5 text-center">
      <h2 className="text-success">¡Compra exitosa!</h2>
      <p>Gracias por tu compra. Monto: <strong>${(state?.amount || 0).toLocaleString("es-CL")}</strong></p>
      <Link className="btn btn-outline-primary" to="/">Volver a la tienda</Link>
    </div>
  );
}