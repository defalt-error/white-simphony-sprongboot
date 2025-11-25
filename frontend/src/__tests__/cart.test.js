import { addToCart, removeFromCart, cartTotal } from "../utils/cart";

describe("Carrito", () => {
  it("agrega un producto correctamente", () => {
    const cart = [];
    const updated = addToCart(cart, { name: "CD", price: 5000 });
    expect(updated.length).toBe(1);
    expect(updated[0].name).toBe("CD");
    expect(cart.length).toBe(0); // inmutabilidad
  });

  it("elimina un producto por índice válido", () => {
    const cart = [{ name: "A", price: 100 }, { name: "B", price: 200 }];
    const updated = removeFromCart(cart, 0);
    expect(updated.length).toBe(1);
    expect(updated[0].name).toBe("B");
  });

  it("calcula el total con strings y números", () => {
    const cart = [{ name: "A", price: "1000" }, { name: "B", price: 2500 }];
    expect(cartTotal(cart)).toBe(3500);
  });
});
