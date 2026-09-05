import crypto from "crypto";
import Razorpay from "razorpay";
import { config } from "../../../config";

let client: Razorpay | null = null;

function getClient(): Razorpay {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new Error("Razorpay is not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET missing)");
  }
  if (!client) {
    client = new Razorpay({ key_id: config.razorpay.keyId, key_secret: config.razorpay.keySecret });
  }
  return client;
}

export class PaymentUtils {
  /** Amount is in the order's major currency unit (e.g. dollars); Razorpay expects the smallest unit (e.g. cents/paise). */
  static async createRazorpayOrder(orderId: string, amount: number, currency: string): Promise<{ id: string }> {
    const razorpay = getClient();
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: orderId,
    });
    return { id: order.id };
  }

  /** Verifies the `X-Razorpay-Signature` header against the raw request body using the webhook secret. */
  static verifyWebhookSignature(rawBody: Buffer, signature: string): boolean {
    if (!config.razorpay.webhookSecret) {
      throw new Error("RAZORPAY_WEBHOOK_SECRET is not configured");
    }
    const expected = crypto
      .createHmac("sha256", config.razorpay.webhookSecret)
      .update(rawBody)
      .digest("hex");
    const expectedBuf = Buffer.from(expected);
    const actualBuf = Buffer.from(signature || "");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }
}
