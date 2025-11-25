import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  function onLogout() { logout(); navigate("/"); }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-black shadow-sm">
      <div className="container">
        <Link
  className="navbar-brand d-flex align-items-center fw-bold"
  to="/"
>
  <img
    src="/imagenes/logo.png"
    alt="White Symphony"
    className="me-2"
    style={{ height: "36px", width: "36px", objectFit: "cover", borderRadius: "50%" }}
  />
  <span>White Symphony</span>
</Link>


        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
            <li className="nav-item"><NavLink className="nav-link" to="/categorias">Categorías</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/ofertas">Ofertas</NavLink></li>

            {!user ? (
              <li className="nav-item ms-lg-3">
                <NavLink className="btn btn-sm btn-outline-light" to="/login">Iniciar sesión</NavLink>
              </li>
            ) : (
              <li className="nav-item dropdown ms-lg-3">
                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                  {user.name} ({user.role})
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><button className="dropdown-item" onClick={onLogout}>Cerrar sesión</button></li>
                </ul>
              </li>
            )}

            <li className="nav-item ms-lg-3">
              <NavLink className="nav-link" to="/carrito">🛒 Carrito {cart.length}</NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
