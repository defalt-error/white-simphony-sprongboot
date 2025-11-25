import { registerUser, loginUser } from "../utils/auth";
import { makeStorage } from "./helpers/mockStorage";

describe("Auth (clientes y admins)", () => {
  it("registra y luego permite login de admin", () => {
    const storage = makeStorage();
    const type = "admins";
    expect(registerUser(storage, type, "admin1", "1234").ok).toBeTrue();
    expect(loginUser(storage, type, "admin1", "1234").ok).toBeTrue();
  });

  it("impide registrar un cliente duplicado", () => {
    const storage = makeStorage();
    const type = "clients";
    expect(registerUser(storage, type, "pepe", "a1").ok).toBeTrue();
    const r2 = registerUser(storage, type, "pepe", "otra");
    expect(r2.ok).toBeFalse();
    expect(r2.error).toContain("existe");
  });
});
