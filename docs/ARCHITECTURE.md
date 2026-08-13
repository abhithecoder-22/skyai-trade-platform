# System Architecture — SKYAI

> Version 1.0

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
│   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐       │
│   │  Web (Next)  │   │ Mobile (P2)  │   │  Admin Panel │       │
│   └──────┬───────┘   └──────┬───────┘   └──────┬───────┘       │
└──────────┼──────────────────┼──────────────────┼───────────────┘
           │                  │                  │
           ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY / REST API                      │
│                    (Express · Node.js · TS)                      │
│  ┌────────┬──────────┬──────────┬─────────┬─────────┬────────┐│
│  │  Auth  │Marketplace│Compliance│   AI    │Payments │Logistics││
│  └────────┴──────────┴──────────┴─────────┴─────────┴────────┘│
└──────────┬──────────────────────────────────────────────────────┘
           │
     ┌─────┴──────────────────────────────────────────┐
     ▼                    ▼                ▼           ▼
┌──────────┐    ┌──────────────┐   ┌──────────┐  ┌─────────┐
│ Supabase │    │  PostgreSQL  │   │  Redis   │  │   S3    │
│   Auth   │    │   (Prisma)   │   │  Cache   │  │ Storage │
└──────────┘    └──────────────┘   └──────────┘  └─────────┘
     │
     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  OpenAI · Gemini · Stripe · PayPal · DHL · FedEx               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Monorepo Layout

| Package | Responsibility |
|---------|----------------|
| `apps/web` | Next.js frontend — pages, components, client-side auth |
| `apps/api` | Express REST API — business logic, integrations |
| `packages/shared` | Shared TypeScript types, enums, validation schemas |
| `packages/database` | Prisma schema, migrations, seed scripts |

---

## 3. Module Boundaries

Each backend module follows a **class-based layered architecture**:

```
modules/<usecase>/
├── routes/
│   └── <usecase>.routes.ts
├── controller/
│   └── <usecase>.controller.ts
├── service/
│   └── <usecase>.service.ts
├── repository/
│   └── <usecase>.repository.ts
├── model/
│   └── <usecase>.model.ts
├── schema/
│   └── <usecase>.schema.ts
└── utils/
    └── <usecase>.utils.ts      # optional
```

See [Backend Architecture](./BACKEND_ARCHITECTURE.md) for full details.

### Module Responsibilities

| Module | Owns |
|--------|------|
| **auth** | Registration, login, JWT, role management |
| **marketplace** | Products, categories, search, cart |
| **compliance** | HS codes, restricted countries, compliance checks |
| **ai** | OpenAI/Gemini integrations, prompt templates |
| **payments** | Stripe checkout, webhooks, order payment status |
| **logistics** | Shipping quotes, tracking, carrier adapters |
| **documents** | PDF generation (invoice, packing list) |
| **orders** | Order lifecycle, status transitions |
| **admin** | User/listing moderation, platform config |

---

## 4. Data Flow — Order Lifecycle

```
Buyer selects product
        │
        ▼
  Compliance check ──► Block/Warn if restricted
        │
        ▼
  Shipping quote (logistics module)
        │
        ▼
  Create order (status: PENDING)
        │
        ▼
  Stripe Checkout ──► Webhook: payment.succeeded
        │
        ▼
  Order status: PAID
        │
        ├──► Generate invoice PDF (documents)
        ├──► Generate packing list PDF (documents)
        └──► Notify seller (email/notification)
        │
        ▼
  Seller ships ──► Add tracking number
        │
        ▼
  Order status: SHIPPED → DELIVERED
```

---

## 5. Authentication Flow

```
Client                    API                     Supabase
  │                        │                          │
  ├── POST /auth/register ─►                          │
  │                        ├── createUser ───────────►│
  │                        ◄── user + session ─────────┤
  │◄── JWT token ──────────┤                          │
  │                        │                          │
  ├── POST /auth/login ────►                          │
  │                        ├── signIn ────────────────►│
  │◄── JWT token ──────────┤                          │
  │                        │                          │
  ├── GET /api/... ────────►                          │
  │   Authorization: Bearer │                          │
  │                        ├── verify JWT ────────────►│
  │◄── response ───────────┤                          │
```

---

## 6. AI Integration Pattern

```
Service Request
      │
      ▼
┌─────────────┐     ┌──────────────┐
│ AI Service  │────►│ Prompt Store │  (templates per use case)
└──────┬──────┘     └──────────────┘
       │
       ├── Provider: OpenAI (primary)
       └── Provider: Gemini (fallback)
       │
       ▼
  Structured Response
  (description, hsCode, riskSummary)
```

**Use Cases:**
- `generateProductDescription(title, category, keywords)`
- `suggestHsCode(description, category)`
- `assessComplianceRisk(hsCode, originCountry, destCountry)`

---

## 7. External Service Adapters

All third-party integrations use an adapter pattern for swappability:

```
interfaces/
├── IPaymentProvider.ts     → StripeAdapter, PayPalAdapter
├── ILogisticsProvider.ts   → DHLAdapter, FedExAdapter
└── IAIProvider.ts            → OpenAIAdapter, GeminiAdapter
```

---

## 8. Security

| Concern | Approach |
|---------|----------|
| Authentication | Supabase Auth + JWT middleware |
| Authorization | Role-based (RBAC): buyer, seller, admin |
| Input validation | Zod schemas on all API inputs |
| Rate limiting | express-rate-limit on auth & AI endpoints |
| File uploads | Presigned S3 URLs, type/size validation |
| Payments | Stripe-hosted checkout (PCI compliant) |
| Secrets | Environment variables, never committed |

---

## 9. Deployment Architecture (Target)

```
                    ┌─────────────┐
                    │   Vercel    │  ← apps/web (Next.js)
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  Railway /  │  ← apps/api (Express)
                    │   Render    │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Supabase │ │  Redis   │ │  AWS S3  │
        │ Postgres │ │ (Upstash)│ │          │
        └──────────┘ └──────────┘ └──────────┘
```

---

## 10. Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Monorepo | Turborepo + npm workspaces | Shared types, single CI pipeline |
| Frontend | Next.js App Router | SSR, API routes, Vercel deployment |
| Backend | Express (not NestJS) | Lightweight, fast MVP iteration |
| ORM | Prisma | Type-safe queries, migration tooling |
| Auth | Supabase Auth | Built-in OAuth, email verification |
| Styling | Tailwind CSS + shadcn/ui | Rapid UI development |
| Validation | Zod | Runtime + compile-time type safety |
| PDF | pdfkit or @react-pdf/renderer | Server-side document generation |
