// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";
  function submit(e) { e.preventDefault(); setError(""); const ok = login(username.trim(), password.trim()); if (ok) { if (username === "admin") navigate("/admin"); else navigate(redirectTo); } else { setError("Credenciales inválidas"); } }
  return (
    <div className="container my-5" style={{maxWidth: 480}}>
      <h2 className="mb-4 text-center">Iniciar sesión</h2>
      <div className="card shadow-sm">
        <div className="card-body">
          <form className="row g-3" onSubmit={submit}>
            <div className="col-12">
              <label className="form-label">Usuario</label>
              <select className="form-select" value={username} onChange={(e)=>setUsername(e.target.value)} required>
                <option value="">Selecciona un perfil</option>
                <option value="cliente">Cliente</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label">Contraseña</label>
              <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="1234" required />
              <div className="form-text">Para evaluar: cliente/1234 o admin/1234</div>
            </div>
            {error && <div className="col-12"><div className="alert alert-danger py-2">{error}</div></div>}
            <div className="col-12 d-grid"><button className="btn btn-primary">Ingresar</button></div>
          </form>
        </div>
      </div>
    </div>
  );
}