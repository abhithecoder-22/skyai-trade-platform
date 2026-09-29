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

const RAZORPAY_RECEIPT_MAX_LENGTH = 56;

export class PaymentUtils {
  /** Amount is in the order's major currency unit (e.g. dollars); Razorpay expects the smallest unit (e.g. cents/paise).
   *  `receipt` is a single order id for a normal checkout, or several joined with a comma for a
   *  batch/cart checkout — Razorpay caps receipt at 56 chars, so anything longer is hashed down. */
  static async createRazorpayOrder(receipt: string, amount: number, currency: string): Promise<{ id: string }> {
    const razorpay = getClient();
    const safeReceipt =
      receipt.length <= RAZORPAY_RECEIPT_MAX_LENGTH
        ? receipt
        : `batch_${crypto.createHash("sha256").update(receipt).digest("hex").slice(0, 40)}`;
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: safeReceipt,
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

  /** Verifies the signature Razorpay Checkout hands back to the browser on
   *  success (`razorpay_order_id|razorpay_payment_id`, HMAC'd with the API
   *  *key secret* — a different scheme and secret than the webhook's). This
   *  lets the frontend confirm payment immediately, independent of whether
   *  Razorpay's servers can reach our webhook URL at all — the case in local
   *  dev, where `localhost` isn't publicly reachable. */
  static verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
    if (!config.razorpay.keySecret) {
      throw new Error("RAZORPAY_KEY_SECRET is not configured");
    }
    const expected = crypto
      .createHmac("sha256", config.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const expectedBuf = Buffer.from(expected);
    const actualBuf = Buffer.from(signature || "");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }
}
