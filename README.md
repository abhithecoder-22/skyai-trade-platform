# SKYAI

**AI-powered global trade platform** — combining marketplace, trade compliance, logistics, payments, and documentation into one ecosystem.

---

## Overview

SKYAI enables businesses to buy and sell globally with built-in:

| Module | Purpose |
|--------|---------|
| **Marketplace** | Product listings, search, orders |
| **Trade Compliance** | HS codes, export/import rules, restricted goods |
| **AI Assistant** | Product descriptions, compliance checks, document generation |
| **Logistics** | Shipping quotes, carrier integration, tracking |
| **Payments** | Multi-currency checkout (Stripe / PayPal) |
| **Trade Documents** | Invoices, packing lists, certificates of origin |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL via Supabase + Prisma ORM |
| Auth | Supabase Auth (email, OAuth) |
| AI | OpenAI / Google Gemini |
| Payments | Stripe (primary), PayPal (secondary) |
| Logistics | DHL / FedEx API adapters |
| Mobile (Phase 2) | Flutter |
| Infra | Docker, GitHub Actions CI/CD |

---

## Repository Structure

```
skyai/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # Node.js REST API
├── packages/
│   ├── shared/              # Shared TypeScript types & constants
│   └── database/            # Prisma schema & migrations
├── docs/                    # Architecture & MVP documentation
├── .github/workflows/       # CI/CD pipelines
├── docker-compose.yml       # Local PostgreSQL + Redis
└── turbo.json               # Monorepo task runner
```

---

## Quick Start

### Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop (for local PostgreSQL & Redis)
- Supabase project (auth keys go in root `.env`)

### Setup & run

From the **repository root** (`omar/`):

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables (single shared .env for the whole monorepo)
cp .env.example .env
# Windows (PowerShell): Copy-Item .env.example .env
# Edit .env — at minimum set DATABASE_URL; add Supabase keys when wiring auth

# 3. Start PostgreSQL + Redis
npm run docker:up

# 4. Generate Prisma client and run migrations
npm run db:generate
npm run db:migrate

# 5. Start web + API together
npm run dev
```

| Service | URL |
|---------|-----|
| Web (Next.js) | http://localhost:3000 |
| API (Express) | http://localhost:4000 |
| API health check | http://localhost:4000/health |
| Prisma Studio | `npm run db:studio` → http://localhost:5555 |

Run a **single app** instead of everything:

```bash
npm run dev --workspace=@skyai/web   # frontend only (port 3000)
npm run dev --workspace=@skyai/api   # backend only (port 4000)
```

Stop Docker when finished: `npm run docker:down`

### Test the project

**Quick smoke test**

1. Open http://localhost:3000 — landing page loads
2. Open http://localhost:4000/health — should return `{ "status": "ok", ... }`
3. Browse http://localhost:3000/marketplace — product grid loads
4. Try http://localhost:3000/auth/register and `/auth/login`

**API smoke test** (PowerShell example):

```powershell
Invoke-RestMethod http://localhost:4000/health
Invoke-RestMethod http://localhost:4000/api/v1/products
```

**Automated checks** (from repo root):

```bash
npm run typecheck   # TypeScript across all packages
npm run build       # Build web + api
npm run test        # Vitest (scaffold in place; add tests over time)
```

See [Development Guide](./docs/DEVELOPMENT.md) for full run instructions, manual API examples, and troubleshooting.

---

## Documentation

| Document | Description |
|----------|-------------|
| [MVP Requirements](./docs/MVP_REQUIREMENTS.md) | Feature scope, user stories, acceptance criteria |
| [Architecture](./docs/ARCHITECTURE.md) | System design, module boundaries, data flow |
| [API Design](./docs/API_DESIGN.md) | REST endpoints, request/response schemas |
| [Database Schema](./docs/DATABASE_SCHEMA.md) | Entity relationships, Prisma models |
| [Development Guide](./docs/DEVELOPMENT.md) | Coding standards, branching, local setup |
| [Roadmap](./docs/ROADMAP.md) | Phased delivery plan post-MVP |
| [Project Structure](./docs/PROJECT_STRUCTURE.md) | Folder layout and module map |
| [Backend Architecture](./docs/BACKEND_ARCHITECTURE.md) | Layered class-based API design |
| [Frontend Architecture](./docs/FRONTEND_ARCHITECTURE.md) | RTK Query, models, module components |

---

## MVP Scope (Phase 1)

- User registration & authentication (buyer / seller roles)
- Seller product listings with categories
- Marketplace browse & search
- Basic trade compliance checks (HS code lookup, restricted country flags)
- AI-powered product description & compliance suggestions
- Order creation & Stripe checkout
- Shipping quote placeholder (manual rate + DHL adapter stub)
- Invoice & packing list PDF generation
- Admin dashboard (users, listings, orders overview)

---

## License

Proprietary — SKYAI. All rights reserved.
