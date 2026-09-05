import { describe, it, expect } from "vitest";
import { AuthUtils } from "./auth.utils";

describe("AuthUtils", () => {
  describe("password hashing", () => {
    it("hashes a password and can verify it back", async () => {
      const hash = await AuthUtils.hashPassword("Passw0rd!");
      expect(hash).not.toBe("Passw0rd!");
      expect(hash.length).toBeGreaterThan(20);
      await expect(AuthUtils.comparePassword("Passw0rd!", hash)).resolves.toBe(true);
    });

    it("rejects the wrong password", async () => {
      const hash = await AuthUtils.hashPassword("Passw0rd!");
      await expect(AuthUtils.comparePassword("wrong-password", hash)).resolves.toBe(false);
    });

    it("produces a different hash each time (salted)", async () => {
      const a = await AuthUtils.hashPassword("Passw0rd!");
      const b = await AuthUtils.hashPassword("Passw0rd!");
      expect(a).not.toBe(b);
    });
  });

  describe("JWT tokens", () => {
    const user = { id: "user-1", email: "a@b.com", role: "BUYER" as const };

    it("signs a token that verifies back to the same payload", () => {
      const token = AuthUtils.generateToken(user);
      const payload = AuthUtils.verifyToken(token);
      expect(payload.sub).toBe(user.id);
      expect(payload.email).toBe(user.email);
      expect(payload.role).toBe(user.role);
    });

    it("rejects a tampered token", () => {
      const token = AuthUtils.generateToken(user);
      const tampered = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
      expect(() => AuthUtils.verifyToken(tampered)).toThrow();
    });

    it("rejects garbage input", () => {
      expect(() => AuthUtils.verifyToken("not.a.real.token")).toThrow();
    });
  });
});
