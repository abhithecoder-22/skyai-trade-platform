// Runs before any test module is imported, so `config/index.ts` (which reads
// process.env once at import time) picks these up.
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "test-webhook-secret";
