// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
const AuthContext = createContext(null);
const AUTH_KEY = "ws_auth_user_v1";
const USERS = [
  { username: "admin", password: "1234", role: "admin", name: "Administrador" },
  { username: "cliente", password: "1234", role: "user", name: "Cliente" },
];
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  useEffect(() => { if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user)); else localStorage.removeItem(AUTH_KEY); }, [user]);
  function login(username, password) {
    const found = USERS.find(u => u.username === username && u.password === password);
    if (!found) return false;
    setUser({ username: found.username, role: found.role, name: found.name }); return true;
  }
  function logout() { setUser(null); }
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { const ctx = useContext(AuthContext); if (!ctx) throw new Error("useAuth within AuthProvider"); return ctx; }