import crypto from "crypto";
import { describe, it, expect } from "vitest";
import { PaymentUtils } from "./payment.utils";

// Must match vitest.setup.ts, which sets this before any module (including
// config/index.ts) is imported.
const WEBHOOK_SECRET = "test-webhook-secret";

describe("PaymentUtils.verifyWebhookSignature", () => {
  function sign(body: string): string {
    return crypto.createHmac("sha256", WEBHOOK_SECRET).update(body).digest("hex");
  }

  it("accepts a correctly signed payload", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    const signature = sign(body);
    expect(PaymentUtils.verifyWebhookSignature(Buffer.from(body), signature)).toBe(true);
  });

  it("rejects a payload with the wrong signature", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    expect(PaymentUtils.verifyWebhookSignature(Buffer.from(body), "0".repeat(64))).toBe(false);
  });

  it("rejects a payload that was tampered with after signing", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    const signature = sign(body);
    const tamperedBody = JSON.stringify({ event: "payment.failed" });
    expect(PaymentUtils.verifyWebhookSignature(Buffer.from(tamperedBody), signature)).toBe(false);
  });

  it("does not throw on a missing/empty signature", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    expect(() => PaymentUtils.verifyWebhookSignature(Buffer.from(body), "")).not.toThrow();
    expect(PaymentUtils.verifyWebhookSignature(Buffer.from(body), "")).toBe(false);
  });
});
