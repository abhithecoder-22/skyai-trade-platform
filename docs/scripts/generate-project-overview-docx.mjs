/**
 * Generates docs/SKYAI_Project_Overview.docx
 * Run: node docs/scripts/generate-project-overview-docx.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from "docx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "SKYAI_Project_Overview.docx");

function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 180 } });
}

function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } });
}

function h3(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 80 } });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    children: [new TextRun({ text, ...opts })],
  });
}

function bullet(text) {
  return new Paragraph({
    text,
    bullet: { level: 0 },
    spacing: { after: 60 },
  });
}

function boldBullet(label, desc) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun({ text: desc }),
    ],
  });
}

function table(headers, rows) {
  const headerCells = headers.map(
    (h) =>
      new TableCell({
        shading: { fill: "1E3A5F", type: ShadingType.CLEAR },
        children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: "FFFFFF" })] })],
      })
  );
  const dataRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              children: [new Paragraph({ text: cell })],
            })
        ),
      })
  );
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
    rows: [new TableRow({ children: headerCells }), ...dataRows],
  });
}

const doc = new Document({
  creator: "SKYAI",
  title: "SKYAI Project Overview",
  description: "Platform structure, terminology, tech stack, and repository organization",
  sections: [
    {
      properties: {},
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [new TextRun({ text: "SKYAI", bold: true, size: 56, color: "1E3A5F" })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          children: [new TextRun({ text: "Project Overview & Technical Guide", size: 28 })],
        }),
        p("Document version: 2.0"),
        p("Purpose: Explain what SKYAI is, how the repository is organized, key terminology, and the technology stack behind the delivered MVP."),

        h1("1. What is SKYAI?"),
        p(
          "SKYAI is an AI-powered global trade platform. It combines a marketplace (buyers and sellers), international trade compliance, logistics tracking, payments, and trade documentation in one system."
        ),
        p(
          "Think of it as a cross-border e-commerce platform (similar in spirit to a marketplace like Flipkart or Amazon) but purpose-built for international trade: sellers in one country ship to buyers in another, with HS codes, customs rules, restricted-destination screening, and trade documents built directly into the order flow."
        ),

        h2("1.1 Core capabilities (delivered)"),
        bullet("Marketplace — product listings with photos, multi-select filtering (category, currency, origin country, HS code, price range), search, and sort"),
        bullet("Shopping cart — multi-item checkout, scoped to one seller per cart"),
        bullet("Trade compliance — live HS code lookup against a 140+ code reference database, restricted-country screening, and an admin review workflow for held orders"),
        bullet("AI assistant — product description generation and HS code suggestion, powered by a live language model"),
        bullet("Logistics tracking — a six-stage shipment pipeline (label created through delivered) with a full timestamped audit trail, operated by admin until live carrier APIs are connected"),
        bullet("Payments — real checkout and payment confirmation via Razorpay, in test mode"),
        bullet("Trade documents — auto-generated, branded PDF invoices, packing lists, and certificates of origin (the certificate only for cross-border orders)"),
        bullet("Admin console — platform statistics with trend charts, plus dedicated management screens for orders, users, product listings, HS codes, and restricted countries"),
        bullet("Authentication — email/password registration with email verification, password reset, and optional one-click Google sign-in"),
        bullet("Notifications — transactional email for verification, new orders, and payment confirmation"),

        h2("1.2 User roles"),
        table(
          ["Role", "Description"],
          [
            ["Guest", "Browse the marketplace and view products without logging in"],
            ["Buyer", "Register, purchase products, track orders, download trade documents"],
            ["Seller", "List products, manage inventory, fulfill and ship orders, view sales analytics"],
            ["Admin", "Manage users, moderate listings, review compliance holds, operate shipment tracking, view platform-wide orders"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h1("2. Glossary — Key Terms Explained"),
        boldBullet(
          "Monorepo",
          "One Git repository containing multiple apps and shared packages (web, API, database) managed together."
        ),
        boldBullet(
          "Turborepo",
          "Task runner that runs dev, build, lint, and test across all packages in parallel with caching."
        ),
        boldBullet(
          "npm workspaces",
          "npm feature that links packages inside the repo (e.g. the web app importing shared types)."
        ),
        boldBullet(
          "MVP (Minimum Viable Product)",
          "Phase 1 delivery scope — a working, end-to-end platform with every core feature functioning against real services; two integrations remain deferred pending client-provided credentials (see Section 9)."
        ),
        boldBullet(
          "Prisma",
          "Type-safe ORM (Object-Relational Mapper) for PostgreSQL. Schema lives in packages/database; generates a TypeScript client used by every backend module."
        ),
        boldBullet(
          "PostgreSQL model",
          "Database table/entity defined only in packages/database/prisma/schema.prisma (User, Product, Order, etc.). Not duplicated elsewhere."
        ),
        boldBullet(
          "API model (module model/)",
          "TypeScript interfaces for HTTP request/response shapes in the API layer — distinct from the database schema."
        ),
        boldBullet(
          "Supabase Auth",
          "Hosted identity service used specifically as an optional Google sign-in broker, toggleable via an environment flag. Primary authentication (email/password, sessions, verification) is SKYAI's own JWT-based system — see Section 7."
        ),
        boldBullet(
          "HS Code",
          "Harmonized System code — the international standard for classifying traded goods, used throughout customs and compliance checks."
        ),
        boldBullet(
          "Compliance hold",
          "An order status a purchase enters automatically when its destination country (optionally combined with the product's HS chapter) matches a restricted-trade rule. Only an admin can release or cancel a held order."
        ),
        boldBullet(
          "RTK Query",
          "Redux Toolkit's data-fetching layer on the frontend — calls the REST API with built-in caching, loading states, and typed hooks."
        ),
        boldBullet(
          "Layered architecture",
          "Backend pattern used by every module: Routes → Controller → Service → Repository → Database, with Zod validation and typed models at each boundary."
        ),
        boldBullet(
          "Adapter-ready design",
          "External integrations (payments, AI, logistics) are isolated behind their own service/utility layer, so swapping or adding a provider does not require touching business logic elsewhere."
        ),
        boldBullet(
          "Deferred feature",
          "A feature that is not built yet because it requires an external account or paid credential only the client can provide (e.g. a live DHL API key) — distinct from a stub, since nothing is faked in its place."
        ),

        h1("3. Technology Stack"),
        table(
          ["Layer", "Technology", "Purpose"],
          [
            ["Frontend", "Next.js 14 (App Router), React, TypeScript", "Web UI, marketplace, and role-based dashboards"],
            ["Styling", "Tailwind CSS", "Utility-first styling across the whole web app"],
            ["Charts", "Recharts", "Revenue/order trend charts on seller and admin dashboards"],
            ["State / API client", "Redux Toolkit, RTK Query", "Global state and typed REST calls from the web app"],
            ["Backend", "Node.js, Express, TypeScript", "REST API, business logic, and third-party integrations"],
            ["Validation", "Zod", "Request body/query validation on every API endpoint"],
            ["Database", "PostgreSQL (hosted on Supabase) + Prisma ORM", "Persistent data; schema and migrations in packages/database"],
            ["Primary auth", "Custom JWT + bcrypt", "Registration, login, password reset, email verification"],
            ["Secondary auth", "Supabase Auth (Google OAuth)", "Optional one-click Google sign-in, toggleable per environment"],
            ["AI", "Groq (Llama models, OpenAI-compatible API)", "Product descriptions and HS code suggestions"],
            ["Payments", "Razorpay", "Checkout, payment confirmation (webhook + client-side verification)"],
            ["Logistics", "Manual admin-operated pipeline", "Shipment status tracking with full audit history; live carrier APIs deferred"],
            ["Document generation", "PDFKit", "Branded invoice, packing list, and certificate of origin PDFs"],
            ["File storage", "AWS S3", "Product photos and generated trade documents, via signed URLs"],
            ["Email", "SMTP (Nodemailer)", "Verification, password reset, and order notification emails"],
            ["Monorepo tooling", "Turborepo + npm workspaces", "Build and dev orchestration across apps/packages"],
            ["Testing", "Vitest", "Unit and service-layer test suite on the API"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h1("4. Repository Organization"),
        p("The project root is a monorepo. High-level layout:"),
        p("omar/"),
        bullet("apps/web/ — Next.js frontend (port 3000)"),
        bullet("apps/api/ — Express REST API (port 4000)"),
        bullet("packages/database/ — Prisma schema, migrations, and the exported Prisma client"),
        bullet("docs/ — Architecture, requirements, and delivery documentation"),
        bullet(".env — Single shared environment file for the whole monorepo (not committed)"),

        h2("4.1 apps/web (Frontend)"),
        p("Next.js 14 application structure:"),
        bullet("app/ — Routes and pages (landing, auth, marketplace, cart, role dashboards, order detail)"),
        bullet("components/ — UI organized by feature (home, auth, marketplace, dashboard, orders, cart, layout)"),
        bullet("models/ — Frontend TypeScript types per module (auth, product, order, admin, compliance)"),
        bullet("services/ — RTK Query API definitions and the Redux store"),
        bullet("utils/ — Helpers (Supabase client, token storage, role guards, styling)"),

        h2("4.2 apps/api (Backend)"),
        p("Express API with class-based, layered modules:"),
        bullet("core/router/ — Mounts all /api/v1 routes"),
        bullet("core/utils/ — Response shaping, validation, pagination, async handler"),
        bullet("middleware/ — Authentication and centralized error handling"),
        bullet("modules/ — Feature modules (auth, product, compliance, ai, order, payment, logistics, document, admin, notification)"),
        bullet("config/ — Typed environment configuration"),

        h2("4.3 packages/database"),
        p("Single source of truth for PostgreSQL:"),
        bullet("prisma/schema.prisma — All database models and enums"),
        bullet("prisma/migrations/ — Schema change history"),
        bullet("src/index.ts — Exports the Prisma client used by every API repository"),

        h1("5. Backend Module Structure"),
        p("Each API feature lives under apps/api/src/modules/<usecase>/ with the same layered folders:"),
        p("modules/<usecase>/"),
        bullet("routes/ — HTTP routes and middleware chain"),
        bullet("controller/ — Parses the request, calls the service, returns the HTTP response"),
        bullet("service/ — Business rules and orchestration"),
        bullet("repository/ — Database access via Prisma"),
        bullet("model/ — TypeScript interfaces (request/response shapes, not the Postgres schema)"),
        bullet("schema/ — Zod validation schemas"),
        bullet("utils/ — Module-specific helpers (e.g. PDF generation, S3 signing, Razorpay signature verification)"),

        h2("5.1 API modules map"),
        table(
          ["Module", "Route prefix", "Responsibility"],
          [
            ["auth", "/api/v1/auth", "Register, login, JWT issuance, email verification, password reset, Google OAuth linking"],
            ["product", "/api/v1/products", "Listings, categories, search, photo uploads"],
            ["compliance", "/api/v1/compliance", "HS code lookup, restricted-country data, compliance checks"],
            ["ai", "/api/v1/ai", "AI-generated descriptions and HS code suggestions"],
            ["order", "/api/v1/orders", "Order lifecycle, shipment tracking, compliance review"],
            ["payment", "/api/v1/payments", "Razorpay checkout, webhook, and payment verification"],
            ["logistics", "/api/v1/logistics", "Shipping cost estimation"],
            ["document", "/api/v1/orders/:id/documents", "Trade document generation and download"],
            ["admin", "/api/v1/admin", "Platform statistics, user/product moderation, HS code and restricted-country management"],
            ["notification", "internal (no public routes)", "Transactional email sending, used by other modules"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h2("5.2 Request flow"),
        p("HTTP Request → routes.ts (Zod validation + auth middleware) → controller → service → repository → PostgreSQL"),

        h1("6. Database Models (PostgreSQL)"),
        p("All Postgres entities are defined in packages/database/prisma/schema.prisma only."),
        table(
          ["Model", "Purpose"],
          [
            ["User", "Buyers, sellers, and admins; optionally linked to a Supabase identity via supabaseId for Google sign-in"],
            ["Product", "Seller listings — price, category, origin country, HS code, photos"],
            ["Order", "Purchase record — shipping address, compliance result, compliance review decision, totals, status"],
            ["Payment", "Razorpay order/payment identifiers and payment status"],
            ["Shipment", "Carrier, tracking number, and current shipment status for a shipped order"],
            ["ShipmentEvent", "Timestamped, admin-attributed history of every shipment status change (the tracking audit trail)"],
            ["Document", "Generated trade PDFs (invoice, packing list, certificate of origin), stored in S3"],
            ["HsCode", "Reference data for Harmonized System codes, including export-license flags"],
            ["RestrictedCountry", "Rules for blocked or restricted trade destinations, optionally scoped to an HS chapter"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h1("7. Authentication — What We Use and How It Works"),
        h2("7.1 What we use for auth"),
        p(
          "SKYAI's primary authentication is a custom, self-hosted system: passwords are hashed with bcrypt, sessions are backed by signed JWTs, and registration requires email verification before an account is treated as fully active. This is the system of record for every account."
        ),
        p(
          "Supabase Auth is used alongside it as a secondary, optional path: a buyer or seller may instead sign in with Google in one click. That flow is brokered through Supabase, and the resulting identity is linked to the same User record by email or a stored Supabase ID — there is no separate account or permission model for Google users. Google sign-in is controlled by a single environment flag and can be switched on or off without a deployment."
        ),
        table(
          ["Component", "Technology", "Location in code"],
          [
            ["Password hashing", "bcrypt", "apps/api/src/modules/auth/utils/auth.utils.ts"],
            ["Session tokens", "Signed JWT", "apps/api/src/modules/auth/utils/auth.utils.ts"],
            ["API protection", "JWT Bearer middleware", "apps/api/src/middleware/auth.middleware.ts"],
            ["Google sign-in (optional)", "Supabase Auth, env-flag gated", "apps/web/src/utils + apps/api/src/modules/auth"],
            ["User storage", "PostgreSQL User model", "packages/database/prisma/schema.prisma"],
            ["Web API calls", "RTK Query authApi", "apps/web/src/services/auth/authApi.ts"],
            ["Token storage (web)", "localStorage via TokenUtil", "apps/web/src/utils/auth/token.util.ts"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h2("7.2 Why this approach"),
        bullet("Full control over the account model — one consistent User table regardless of sign-in method"),
        bullet("No hard dependency on a third-party identity provider for core login — Google sign-in is additive, not required"),
        bullet("Real password security (bcrypt hashing, never stored or logged in plaintext) and real email verification, not a placeholder"),
        bullet("JWT tokens integrate cleanly with the Express middleware and role-checking used across every protected route"),

        h2("7.3 Auth flows (as implemented)"),
        p("Register: Client → POST /api/v1/auth/register → password hashed with bcrypt → User row created → verification email sent with a time-limited token"),
        p("Login: Client → POST /api/v1/auth/login → credentials verified → signed JWT returned along with the user's role (BUYER | SELLER | ADMIN)"),
        p("Google sign-in (optional): Client → Supabase OAuth handshake → API links or creates a User by email/Supabase ID → same JWT-based session as a normal login"),
        p("Protected routes: Client sends Authorization: Bearer <token> → AuthMiddleware verifies the JWT → role checks (e.g. requireRole('ADMIN')) gate specific endpoints"),

        h2("7.4 Role-based access (RBAC)"),
        table(
          ["Role", "Can do"],
          [
            ["BUYER", "Browse, purchase, track orders, download trade documents, confirm delivery"],
            ["SELLER", "Create and manage listings, use AI tools, fulfill and ship orders, view sales analytics"],
            ["ADMIN", "Moderate users/listings, review compliance holds, operate shipment tracking, view all orders and platform statistics"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),
        p("Enforced in code via AuthMiddleware.requireRole(...) on routes such as AI endpoints, admin management endpoints, and shipment/compliance review actions."),

        h1("8. AI — Why We Use It and How It Works"),
        h2("8.1 Why AI in SKYAI?"),
        p(
          "Global trade is complex. Sellers must write product descriptions and classify goods with the correct HS code before a listing can be trusted for cross-border compliance. AI removes the two most tedious, error-prone parts of that process."
        ),
        bullet("Generate a product description from a title, category, and optional keywords"),
        bullet("Suggest the most likely HS codes for a product, ranked by confidence against SKYAI's own reference database"),
        bullet("Reduce listing time and classification errors for sellers new to export documentation"),

        h2("8.2 AI provider"),
        table(
          ["Provider", "Role", "Notes"],
          [
            ["Groq", "Live AI provider (Llama models via an OpenAI-compatible API)", "Selected for its free tier and low latency; used for both description generation and HS code suggestion"],
          ]
        ),
        new Paragraph({ spacing: { after: 120 } }),
        p("The provider is isolated behind its own service layer, so a different model or vendor could be substituted without changing any calling code."),

        h2("8.3 AI use cases in the platform"),
        table(
          ["Use case", "Who uses it", "API endpoint"],
          [
            ["Generate product description", "Seller", "POST /api/v1/ai/generate-description"],
            ["Suggest HS code", "Seller", "POST /api/v1/ai/suggest-hs-code"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h2("8.4 How AI is structured in code"),
        p("Backend module: apps/api/src/modules/ai/"),
        bullet("routes/ai.routes.ts — registers endpoints, requires SELLER role, Zod validation"),
        bullet("controller/ai.controller.ts — receives the HTTP request, calls AiService, returns JSON"),
        bullet("service/ai.service.ts — builds the prompt and calls the Groq client"),
        bullet("model/ai.model.ts — TypeScript types for input/output"),
        bullet("schema/ai.schema.ts — Zod schemas for request validation"),
        bullet("utils/ai.utils.ts — Groq client configuration and prompt templates"),

        h2("8.5 AI request flow (example: suggest HS code)"),
        p("1. Seller submits a short product description"),
        p("2. ai.routes.ts → AuthMiddleware confirms the caller is a SELLER"),
        p("3. ValidateUtil checks the body against the request schema (Zod)"),
        p("4. aiController.suggestHsCode → aiService ranks candidates from SKYAI's HS code database using Groq"),
        p("5. Response: a ranked list of HS codes with descriptions and confidence scores"),

        h1("9. External Services & Integrations"),
        table(
          ["Service", "Role in SKYAI", "Status"],
          [
            ["Supabase", "Hosted PostgreSQL and optional Google OAuth broker", "Live"],
            ["Razorpay", "Checkout, payment confirmation (webhook and client-side verification)", "Live (test mode)"],
            ["Groq", "AI descriptions and HS code suggestions", "Live"],
            ["AWS S3", "Product photo and trade document storage", "Live"],
            ["SMTP", "Verification, password reset, and order notification email", "Live"],
            ["PayPal", "Alternate payment method", "Deferred — requires a PayPal Business account and sandbox API credentials from the client"],
            ["DHL / FedEx", "Live shipping rates and carrier-fed tracking", "Deferred — requires developer API keys from the client; a manual admin-operated tracking pipeline stands in for it today"],
          ]
        ),
        new Paragraph({ spacing: { after: 200 } }),

        h1("10. Environment Configuration"),
        p("One .env file at the repository root is used by the web app, the API, and database scripts."),
        bullet("DATABASE_URL — PostgreSQL connection string (Supabase-hosted)"),
        bullet("JWT_SECRET / JWT_EXPIRES_IN — API session token signing"),
        bullet("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY — Supabase client configuration"),
        bullet("GOOGLE_AUTH_ENABLED — toggles Google sign-in on or off"),
        bullet("GROQ_API_KEY — AI provider"),
        bullet("RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET — payment processing"),
        bullet("AWS_S3_BUCKET / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_REGION — file storage"),
        bullet("SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / SMTP_FROM — transactional email"),
        bullet("DHL_API_KEY / FEDEX_API_KEY / FEDEX_API_SECRET — reserved for the deferred live logistics integration"),

        h1("11. How to Run Locally"),
        p("Prerequisites: Node.js 20+, npm 10+."),
        bullet("npm install"),
        bullet("Copy .env.example to .env and fill in the values above"),
        bullet("npm run db:generate — generate the Prisma client"),
        bullet("npm run db:migrate — apply database migrations"),
        bullet("npm run dev — start the web app (3000) and API (4000) together"),
        p("URLs: Web http://localhost:3000 | API http://localhost:4000 | Health check http://localhost:4000/health"),

        h1("12. MVP Scope (Phase 1) — Delivered"),
        bullet("Registration, login, email verification, password reset, and optional Google sign-in"),
        bullet("Seller product listings with photo upload, and marketplace browse/search/filter"),
        bullet("Shopping cart with single-seller-per-checkout enforcement"),
        bullet("AI-assisted product descriptions and HS code suggestions"),
        bullet("Order creation with automatic compliance screening, including a compliance-hold and admin-review workflow"),
        bullet("Razorpay checkout with dual payment confirmation (webhook and client-side verification, for reliability)"),
        bullet("Manual, audit-tracked shipment pipeline with buyer-side delivery confirmation"),
        bullet("Automatic generation of branded invoice, packing list, and certificate of origin PDFs"),
        bullet("Admin console: platform statistics with trend charts, and dedicated screens for orders, users, products, HS codes, and restricted countries"),
        bullet("Seller analytics dashboard with revenue and order-volume charts"),

        h1("13. Related Documentation (in docs/)"),
        bullet("CLIENT_REQUIREMENTS.md — Requirement-by-requirement delivery status"),
        bullet("ARCHITECTURE.md — System design and data flows"),
        bullet("API_DESIGN.md — REST endpoints and payloads"),
        bullet("DATABASE_SCHEMA.md — Entity relationships"),
        bullet("DEVELOPMENT.md — Setup, commands, troubleshooting"),
        bullet("PROJECT_STRUCTURE.md — Folder and module map"),
        bullet("ROADMAP.md — Post-MVP phases, including the two deferred integrations above"),

        h1("14. Summary"),
        p(
          "SKYAI is a monorepo global trade platform: a Next.js frontend, an Express API, and PostgreSQL via Prisma, hosted on Supabase. Authentication is a self-hosted JWT system with optional Google sign-in. AI (Groq), payments (Razorpay), file storage (AWS S3), and email (SMTP) are all live, working integrations — not placeholders. The platform's compliance engine automatically screens every order against restricted destinations and routes questionable ones to an admin for review, and every paid order produces real, branded trade documents. Two integrations remain deferred by design — live carrier tracking (DHL/FedEx) and PayPal — each waiting only on API credentials the client can provide when ready."
        ),

        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 400 },
          children: [new TextRun({ text: "— End of document —", italics: true, color: "666666" })],
        }),
      ],
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(OUT, buffer);
console.log(`Created: ${OUT}`);
