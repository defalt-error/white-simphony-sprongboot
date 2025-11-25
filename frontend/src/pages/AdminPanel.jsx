import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

export default function AdminPanel() {
  const STORAGE = window.localStorage;
  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (STORAGE.getItem("adminLogged") !== "true") {
      window.location.href = "/login";
    }
  }, []);

  const addRow = (e) => {
    e.preventDefault();
    const name = e.target.nombre.value.trim();
    const price = Number(e.target.precio.value || 0);
    if (!name) return;
    setRows((r) => [...r, { name, price }]);
    e.target.reset();
  };

  return (
    <>
      <Navbar />
      <header style={{display:"flex", alignItems:"center", gap:12, padding:"10px 16px"}}>
        <div style={{marginLeft:"auto"}}>
          <button className="btn-logout" onClick={() => {
            STORAGE.removeItem("adminLogged");
            STORAGE.removeItem("adminUser");
            window.location.href = "/";
          }}>Cerrar sesión</button>
        </div>
      </header>

      <main>
        <section id="productos">
          <h2>Gestión de Productos</h2>
          <form id="formProducto" onSubmit={addRow}>
            <input type="text" name="nombre" placeholder="Nombre del producto" required />
            <input type="number" name="precio" placeholder="Precio" required />
            <button type="submit">Agregar</button>
          </form>
          <table id="tablaProductos">
            <thead>
              <tr><th>Nombre</th><th>Precio</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.name}</td>
                  <td>${r.price}</td>
                  <td>
                    <button className="eliminar" onClick={() => {
                      setRows((prev) => prev.filter((_, idx) => idx !== i));
                    }}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="usuarios">
          <h2>Usuarios Registrados</h2>
          <ul>
            <li>Juan Pérez</li>
            <li>María López</li>
            <li>Usuario demo</li>
          </ul>
        </section>
      </main>
    </>
  );
}
