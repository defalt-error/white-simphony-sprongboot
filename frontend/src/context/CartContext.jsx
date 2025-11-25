// src/context/CartContext.jsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getProduct } from "../data/products";

const CartContext = createContext(null);
const CART_KEY = "ws_cart_v1";
const USER_KEY = "ws_user_v1";

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  });
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : { name: "", email: "", address: "", city: "" };
  });

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(USER_KEY, JSON.stringify(user)), [user]);

  function addToCart(productId, qty = 1) {
    setCart(prev => {
      const found = prev.find(i => i.id === productId);
      if (found) return prev.map(i => i.id === productId ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { id: productId, qty }];
    });
  }
  function removeFromCart(productId) { setCart(prev => prev.filter(i => i.id !== productId)); }
  function clearCart() { setCart([]); }

  const itemsDetailed = useMemo(() => cart.map(i => {
    const p = getProduct(i.id); return p ? { ...p, qty: i.qty, subtotal: p.price * i.qty } : i;
  }), [cart]);
  const total = useMemo(() => itemsDetailed.reduce((acc, i) => acc + (i.subtotal || 0), 0), [itemsDetailed]);

  return <CartContext.Provider value={{ cart, itemsDetailed, total, addToCart, removeFromCart, clearCart, user, setUser }}>{children}</CartContext.Provider>;
}
export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error("useCart within provider"); return ctx; }