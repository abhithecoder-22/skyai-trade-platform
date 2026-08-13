# SKYAI — Project Structure

> Initial scaffold for MVP delivery

```
skyai/
│
├── apps/api/src/
│   ├── core/
│   │   ├── types/          # Shared API types
│   │   ├── utils/          # ResponseUtil, ValidateUtil, PaginationUtil
│   │   ├── model/          # DI — initialize repositories, services, controllers
│   │   └── router/         # v1 route registration
│   ├── middleware/
│   └── modules/            # Feature modules (layer folders per use case)
│
├── packages/
│   ├── shared/
│   └── database/
│
└── docs/
```

---

## Backend Module Structure (Per Use Case)

Each module folder is named after its use case and contains:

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

---

## Module Map

| Use Case | Folder | Route Prefix | Files |
|----------|--------|-------------|-------|
| Authentication | `auth/` | `/api/v1/auth` | model, schema, repository, service, controller, routes, utils |
| Products | `product/` | `/api/v1/products` | model, schema, repository, service, controller, routes |
| Compliance | `compliance/` | `/api/v1/compliance` | model, schema, repository, service, controller, routes, utils |
| AI | `ai/` | `/api/v1/ai` | model, schema, repository, service, controller, routes, utils |
| Orders | `order/` | `/api/v1/orders` | model, schema, repository, service, controller, routes |
| Payments | `payment/` | `/api/v1/payments` | model, schema, repository, service, controller, routes, utils |
| Logistics | `logistics/` | `/api/v1/logistics` | model, schema, repository, service, controller, routes, utils |
| Documents | `document/` | `/api/v1/orders/:id/documents` | model, schema, repository, service, controller, routes |
| Admin | `admin/` | `/api/v1/admin` | model, schema, repository, service, controller, routes |

---

## Request Flow

```
HTTP Request
    ↓
*.routes.ts        → ValidateUtil (Zod) + AuthMiddleware
    ↓
*Controller        → Parse request, call service, format response
    ↓
*Service           → Business rules, orchestration
    ↓
*Repository        → Prisma / database queries
    ↓
PostgreSQL
```

See [Backend Architecture](./BACKEND_ARCHITECTURE.md) for class patterns and code examples.
