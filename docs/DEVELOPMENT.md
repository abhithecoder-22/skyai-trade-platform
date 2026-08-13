# Development Guide — SKYAI

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 20+ |
| npm | 10+ |
| Docker Desktop | Latest |
| Git | Latest |

---

## Environment variables

This monorepo uses **one shared `.env` file at the repository root**.

```bash
cp .env.example .env
```

Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

Fill in values as you integrate services. For local development, the defaults in `.env.example` work for Postgres/Redis via Docker. Supabase, Stripe, and AI keys can stay empty until those features are wired.

Turbo watches the root `.env` for cache invalidation (`turbo.json` → `globalDependencies`).

---

## Run the project

All commands below are run from the **repository root**.

### First-time setup

```bash
npm install
cp .env.example .env          # or Copy-Item on Windows
npm run docker:up
npm run db:generate
npm run db:migrate
npm run dev
```

### What starts when you run `npm run dev`

Turbo runs both apps in parallel:

| App | Command | URL |
|-----|---------|-----|
| `@skyai/web` | `next dev --port 3000` | http://localhost:3000 |
| `@skyai/api` | `tsx watch src/index.ts` | http://localhost:4000 |

### Run apps individually

```bash
npm run dev --workspace=@skyai/web
npm run dev --workspace=@skyai/api
```

### Database tools

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma client (required after `npm install` or schema changes) |
| `npm run db:migrate` | Apply pending migrations to local Postgres |
| `npm run db:studio` | Open Prisma Studio at http://localhost:5555 |
| `npm run docker:up` | Start Postgres (5432) + Redis (6379) |
| `npm run docker:down` | Stop Docker services |

### Other project commands

| Command | Description |
|---------|-------------|
| `npm run build` | Build all packages |
| `npm run lint` | Lint all packages |
| `npm run typecheck` | TypeScript check across monorepo |
| `npm run test` | Run Vitest tests |

---

## Test the project

### 1. Verify services are running

**Docker**

```bash
docker ps
```

You should see `skyai-postgres` and `skyai-redis`.

**API health**

```bash
curl http://localhost:4000/health
```

Expected response:

```json
{ "status": "ok", "service": "skyai-api", "version": "0.1.0" }
```

PowerShell:

```powershell
Invoke-RestMethod http://localhost:4000/health
```

**Web**

Open http://localhost:3000 in the browser. The landing page should load without errors.

---

### 2. Manual UI testing

| Page | URL | What to check |
|------|-----|---------------|
| Home | http://localhost:3000 | Hero, module cards, navigation |
| Marketplace | http://localhost:3000/marketplace | Product grid renders |
| Register | http://localhost:3000/auth/register | Form, role selector (Buyer/Seller) |
| Login | http://localhost:3000/auth/login | Login form submits to API |

> **Note:** Auth and repositories are still scaffold/stub data in places. Register/login may succeed against the API without a live Supabase or Postgres connection until those integrations are completed.

---

### 3. Manual API testing

Base URL: `http://localhost:4000/api/v1`

See [API Design](./API_DESIGN.md) for full request/response schemas.

**List products (no auth)**

```bash
curl http://localhost:4000/api/v1/products
```

**Register a user**

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","password":"SecurePass123!","fullName":"Jane Seller","role":"SELLER"}'
```

**Login**

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","password":"SecurePass123!"}'
```

Use the returned `token` for protected routes:

```bash
curl http://localhost:4000/api/v1/auth/me \
  -H "Authorization: Bearer <token>"
```

PowerShell register example:

```powershell
Invoke-RestMethod -Method POST -Uri http://localhost:4000/api/v1/auth/register `
  -ContentType "application/json" `
  -Body '{"email":"seller@example.com","password":"SecurePass123!","fullName":"Jane Seller","role":"SELLER"}'
```

---

### 4. Automated checks

Run before opening a PR:

```bash
npm run typecheck
npm run build
npm run test
```

| Check | What it validates |
|-------|-------------------|
| `typecheck` | TypeScript compiles in web, api, shared, database |
| `build` | Next.js and Express production builds |
| `test` | Vitest unit/integration tests (add tests under `apps/api` as features land) |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, build, and test on pushes to `main` / `develop`.

---

### 5. Seed sample data (optional)

After migrations, seed the database:

```bash
npm run seed --workspace=@skyai/database
```

Then refresh the marketplace or query products via the API.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `EADDRINUSE` on port 4000 or 3000 | Stop the process using that port, or change `PORT` / Next.js port |
| `PrismaClient` TypeScript error | Run `npm run db:generate` |
| Database connection failed | Ensure Docker is running: `npm run docker:up` |
| `Cannot GET /` on port 4000 | That is the API root — use http://localhost:3000 for the web app |
| Empty env vars in web/api | Confirm `.env` exists at the **repo root**, not inside `apps/` |

---

## Branching Strategy

```
main          ← production-ready
develop       ← integration branch
feature/*     ← new features
fix/*         ← bug fixes
release/*     ← release candidates
```

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add Stripe checkout integration
fix: resolve compliance check for EU destinations
docs: update API design for orders endpoint
chore: upgrade Next.js to 14.2
```

---

## Code Standards

### TypeScript

- Strict mode enabled
- No `any` — use `unknown` and narrow
- Shared types live in `@skyai/shared`

### API Modules

Each module must have these files (class-based):

- `<usecase>.model.ts` in `model/` — TypeScript interfaces
- `<usecase>.schema.ts` in `schema/` — Zod validation schemas
- `<usecase>.repository.ts` in `repository/` — Data access class
- `<usecase>.service.ts` in `service/` — Business logic class
- `<usecase>.controller.ts` in `controller/` — HTTP handler class
- `<usecase>.routes.ts` in `routes/` — Route entry point with DI wiring

```typescript
// Route entry point pattern
const repository = new ProductRepository();
const service = new ProductService(repository);
const controller = new ProductController(service);

productRoutes.post(
  "/",
  ValidateUtil.request({ body: createProductSchema }),
  AsyncHandlerUtil.wrap(controller.create)
);
```

### Frontend

- App Router (`app/` directory)
- Server Components by default; `"use client"` only when needed
- Co-locate components with their routes where practical
- Use `@skyai/shared` types for API responses

### Error Handling

```typescript
// API error response pattern
throw new AppError('COMPLIANCE_BLOCKED', 'Destination country is restricted', 422);
```

---

## Testing strategy (planned)

| Layer | Tool | Location |
|-------|------|----------|
| Unit | Vitest | `*.test.ts` co-located with source |
| Integration | Vitest + Supertest | `apps/api/tests/` |
| E2E | Playwright | `apps/web/e2e/` |

Run all tests: `npm run test`

---

## Adding a New Module

1. Create folder under `apps/api/src/modules/<name>/`
2. Add routes, controller, service, repository
3. Register routes in `apps/api/src/core/router/v1.router.ts`
4. Add shared types to `packages/shared/src/types/`
5. Update Prisma schema if new entities needed
6. Document endpoints in `docs/API_DESIGN.md`

---

## Deployment Checklist

- [ ] All env vars set in production
- [ ] Database migrations applied
- [ ] Stripe webhook URL configured
- [ ] Supabase auth redirect URLs updated
- [ ] CORS origins configured for production domain
- [ ] Rate limiting enabled
- [ ] Error monitoring (Sentry) connected
