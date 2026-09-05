import { describe, it, expect, vi } from "vitest";
import { AuthService } from "./auth.service";
import { AuthRepository } from "../repository/auth.repository";
import { AuthUtils } from "../utils/auth.utils";

function makeRepo(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return {
    findByEmail: vi.fn().mockResolvedValue(null),
    create: vi.fn(),
    findById: vi.fn(),
    updateProfile: vi.fn(),
    updatePasswordHash: vi.fn(),
    setResetToken: vi.fn(),
    findByResetTokenHash: vi.fn().mockResolvedValue(null),
    clearResetToken: vi.fn(),
    setVerificationToken: vi.fn(),
    findByVerificationTokenHash: vi.fn().mockResolvedValue(null),
    markEmailVerified: vi.fn(),
    ...overrides,
  } as unknown as AuthRepository;
}

// Give the fire-and-forget verification email (triggered by register()) a
// moment to settle before each test's assertions/mocks are torn down.
async function flushMicrotasks() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("AuthService.register", () => {
  it("rejects a duplicate email", async () => {
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({
        id: "u1",
        email: "a@b.com",
        fullName: "A",
        role: "BUYER",
        passwordHash: "x",
      }),
    });
    const service = new AuthService(repo);

    await expect(
      service.register({ email: "a@b.com", password: "Passw0rd!", fullName: "A", role: "BUYER" })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(repo.create).not.toHaveBeenCalled();
  });

  it("hashes the password before persisting, never storing it in plaintext", async () => {
    const repo = makeRepo({
      create: vi.fn().mockImplementation(async (data) => ({
        id: "u1",
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        passwordHash: data.passwordHash,
      })),
    });
    const service = new AuthService(repo);

    await service.register({ email: "new@b.com", password: "Passw0rd!", fullName: "New", role: "SELLER" });
    await flushMicrotasks();

    const createCall = (repo.create as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(createCall.passwordHash).not.toBe("Passw0rd!");
    await expect(AuthUtils.comparePassword("Passw0rd!", createCall.passwordHash)).resolves.toBe(true);
  });

  it("never returns the password hash in the public response", async () => {
    const repo = makeRepo({
      create: vi.fn().mockResolvedValue({
        id: "u1",
        email: "new@b.com",
        fullName: "New",
        role: "SELLER",
        passwordHash: "should-not-leak",
      }),
    });
    const service = new AuthService(repo);

    const result = await service.register({ email: "new@b.com", password: "Passw0rd!", fullName: "New", role: "SELLER" });
    await flushMicrotasks();

    expect(result).not.toHaveProperty("passwordHash");
  });

  it("sends a verification email with a hashed, expiring token on successful registration", async () => {
    const repo = makeRepo({
      create: vi.fn().mockResolvedValue({ id: "u1", email: "new@b.com", fullName: "New", role: "SELLER", passwordHash: "x" }),
    });
    const service = new AuthService(repo);

    await service.register({ email: "new@b.com", password: "Passw0rd!", fullName: "New", role: "SELLER" });
    await flushMicrotasks();

    expect(repo.setVerificationToken).toHaveBeenCalledWith("u1", expect.any(String), expect.any(Date));
    const [, storedHash, expiresAt] = (repo.setVerificationToken as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(storedHash).toHaveLength(64); // sha256 hex digest, not the raw token
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
  });
});

describe("AuthService.login", () => {
  it("rejects a nonexistent email with a generic message (no user enumeration)", async () => {
    const repo = makeRepo({ findByEmail: vi.fn().mockResolvedValue(null) });
    const service = new AuthService(repo);

    await expect(service.login({ email: "nobody@b.com", password: "whatever" })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Invalid email or password",
    });
  });

  it("rejects the wrong password with the same generic message", async () => {
    const passwordHash = await AuthUtils.hashPassword("correct-password");
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash }),
    });
    const service = new AuthService(repo);

    await expect(service.login({ email: "a@b.com", password: "wrong-password" })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "Invalid email or password",
    });
  });

  it("issues a real, verifiable token on correct credentials", async () => {
    const passwordHash = await AuthUtils.hashPassword("correct-password");
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash }),
    });
    const service = new AuthService(repo);

    const result = await service.login({ email: "a@b.com", password: "correct-password" });

    expect(result.user.email).toBe("a@b.com");
    const payload = AuthUtils.verifyToken(result.token);
    expect(payload.sub).toBe("u1");
    expect(payload.role).toBe("BUYER");
  });
});

describe("AuthService.changePassword", () => {
  it("rejects the wrong current password", async () => {
    const passwordHash = await AuthUtils.hashPassword("correct-current");
    const repo = makeRepo({
      findById: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash }),
    });
    const service = new AuthService(repo);

    await expect(
      service.changePassword("u1", { currentPassword: "wrong", newPassword: "new-password-1" })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(repo.updatePasswordHash).not.toHaveBeenCalled();
  });

  it("updates the hash when the current password is correct", async () => {
    const passwordHash = await AuthUtils.hashPassword("correct-current");
    const repo = makeRepo({
      findById: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash }),
    });
    const service = new AuthService(repo);

    await service.changePassword("u1", { currentPassword: "correct-current", newPassword: "new-password-1" });

    expect(repo.updatePasswordHash).toHaveBeenCalledWith("u1", expect.any(String));
    const newHash = (repo.updatePasswordHash as ReturnType<typeof vi.fn>).mock.calls[0][1];
    expect(newHash).not.toBe(passwordHash);
    await expect(AuthUtils.comparePassword("new-password-1", newHash)).resolves.toBe(true);
  });
});

describe("AuthService.forgotPassword / resetPassword", () => {
  it("does nothing (silently) for an unregistered email — no user enumeration", async () => {
    const repo = makeRepo({ findByEmail: vi.fn().mockResolvedValue(null) });
    const service = new AuthService(repo);

    await expect(service.forgotPassword({ email: "nobody@b.com" })).resolves.toBeUndefined();
    expect(repo.setResetToken).not.toHaveBeenCalled();
  });

  it("stores a hashed reset token (not the raw token) with an expiry, for a registered email", async () => {
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash: "x" }),
    });
    const service = new AuthService(repo);

    await service.forgotPassword({ email: "a@b.com" });

    expect(repo.setResetToken).toHaveBeenCalledWith("u1", expect.any(String), expect.any(Date));
    const [, storedHash, expiresAt] = (repo.setResetToken as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(storedHash).toHaveLength(64); // sha256 hex digest
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects an invalid or expired reset token", async () => {
    const repo = makeRepo({ findByResetTokenHash: vi.fn().mockResolvedValue(null) });
    const service = new AuthService(repo);

    await expect(service.resetPassword({ token: "garbage", newPassword: "new-password-1" })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("resets the password and clears the token on a valid reset token", async () => {
    const repo = makeRepo({
      findByResetTokenHash: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash: "old" }),
    });
    const service = new AuthService(repo);

    await service.resetPassword({ token: "valid-raw-token", newPassword: "new-password-1" });

    expect(repo.updatePasswordHash).toHaveBeenCalledWith("u1", expect.any(String));
    expect(repo.clearResetToken).toHaveBeenCalledWith("u1");
  });
});

describe("AuthService.verifyEmail / resendVerification", () => {
  it("rejects an invalid or expired verification token", async () => {
    const repo = makeRepo({ findByVerificationTokenHash: vi.fn().mockResolvedValue(null) });
    const service = new AuthService(repo);

    await expect(service.verifyEmail({ token: "garbage" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(repo.markEmailVerified).not.toHaveBeenCalled();
  });

  it("marks the account verified on a valid token", async () => {
    const repo = makeRepo({
      findByVerificationTokenHash: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash: "x" }),
    });
    const service = new AuthService(repo);

    await service.verifyEmail({ token: "valid-raw-token" });

    expect(repo.markEmailVerified).toHaveBeenCalledWith("u1");
  });

  it("does nothing for an unregistered email — no user enumeration", async () => {
    const repo = makeRepo({ findByEmail: vi.fn().mockResolvedValue(null) });
    const service = new AuthService(repo);

    await service.resendVerification({ email: "nobody@b.com" });

    expect(repo.setVerificationToken).not.toHaveBeenCalled();
  });

  it("does nothing for an already-verified account", async () => {
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash: "x", emailVerified: true }),
    });
    const service = new AuthService(repo);

    await service.resendVerification({ email: "a@b.com" });

    expect(repo.setVerificationToken).not.toHaveBeenCalled();
  });

  it("sends a new verification token for an unverified, registered email", async () => {
    const repo = makeRepo({
      findByEmail: vi.fn().mockResolvedValue({ id: "u1", email: "a@b.com", fullName: "A", role: "BUYER", passwordHash: "x", emailVerified: false }),
    });
    const service = new AuthService(repo);

    await service.resendVerification({ email: "a@b.com" });

    expect(repo.setVerificationToken).toHaveBeenCalledWith("u1", expect.any(String), expect.any(Date));
  });
});
