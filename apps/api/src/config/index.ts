export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  appUrl: process.env.APP_URL || "http://localhost:3000",
  jwt: {
    secret: process.env.JWT_SECRET || "dev-secret-change-me",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || "",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
  },
  ai: {
    groqKey: process.env.GROQ_API_KEY || "",
    openaiKey: process.env.OPENAI_API_KEY || "",
    geminiKey: process.env.GOOGLE_GEMINI_API_KEY || "",
  },
  logistics: {
    dhlApiKey: process.env.DHL_API_KEY || "",
    fedexApiKey: process.env.FEDEX_API_KEY || "",
    fedexApiSecret: process.env.FEDEX_API_SECRET || "",
  },
  aws: {
    s3Bucket: process.env.AWS_S3_BUCKET || "",
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    region: process.env.AWS_REGION || "us-east-1",
  },
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  },
  auth: {
    // Toggle in .env: GOOGLE_AUTH_ENABLED=true/false. Off by default until
    // Google is configured as an OAuth provider in the Supabase dashboard
    // (Authentication > Providers > Google, using a real Google Cloud OAuth
    // Client ID/Secret) — see docs/CLIENT_REQUIREMENTS.md.
    googleEnabled: process.env.GOOGLE_AUTH_ENABLED === "true",
  },
} as const;
