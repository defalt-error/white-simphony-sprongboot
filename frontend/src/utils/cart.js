export function addToCart(cart, item) {
  if (!item || typeof item.price === "undefined") return cart;
  const price = Number(item.price) || 0;
  return [...cart, { ...item, price }];
}
export function removeFromCart(cart, index) {
  if (index < 0 || index >= cart.length) return cart;
  return cart.filter((_, i) => i !== index);
}
export function cartTotal(cart) {
  return cart.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
}
