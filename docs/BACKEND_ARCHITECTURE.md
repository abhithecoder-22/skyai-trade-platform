# Backend Architecture — Layered Class-Based Design

> SKYAI API · `apps/api`

---

## Overview

Each use-case module follows a **class-based layered architecture** with clear separation of concerns:

```
Request → Routes → Controller → Service → Repository → Database
              ↓         ↓           ↓
           Schema     Model       Utils
```

---

## Folder Structure

```
apps/api/src/
├── core/                           # Application core
│   ├── types/                      # Shared API types (AuthenticatedUser, pagination)
│   ├── utils/                      # ResponseUtil, ValidateUtil, AsyncHandlerUtil, PaginationUtil
│   ├── model/                      # DI — initialize all module instances
│   └── router/                     # v1 route registration
├── middleware/
├── modules/                        # Feature modules (layer folders)
└── app.ts                          # Express setup → uses core/router
```

---

## Core Layer

### `core/model/` — Dependency Injection

Initializes all repository → service → controller instances once at startup:

```typescript
// core/model/auth.ts
const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
export const authController = new AuthController(authService);
```

Module route files import controllers from `core/model` — no local DI in routes.

### `core/router/` — Route Registration

Holds all API v1 route mounting (moved from `app.ts`):

```typescript
// core/router/v1.router.ts
export function createV1Router(): Router {
  const v1 = Router();
  v1.use("/auth", authRoutes);
  v1.use("/products", productRoutes);
  // ...
  return v1;
}
```

`app.ts` simply calls `app.use("/api/v1", createV1Router())`.

---

| File | Layer | Responsibility |
|------|-------|----------------|
| `*.routes.ts` | Entry | Dependency injection, route registration, middleware chain |
| `*.controller.ts` | Presentation | Parse request, call service, return HTTP response |
| `*.service.ts` | Business | Business rules, orchestration, validation logic |
| `*.repository.ts` | Data | Database queries via Prisma, no business logic |
| `*.model.ts` | Types | Interfaces, enums, input/output types |
| `*.schema.ts` | Validation | Zod schemas for request body/query/params |
| `*.utils.ts` | Utility | Pure helper functions specific to the module |

---

## Module List

| Module | Folder | Route Prefix |
|--------|--------|-------------|
| Authentication | `auth/` | `/api/v1/auth` |
| Products | `product/` | `/api/v1/products` |
| Compliance | `compliance/` | `/api/v1/compliance` |
| AI | `ai/` | `/api/v1/ai` |
| Orders | `order/` | `/api/v1/orders` |
| Payments | `payment/` | `/api/v1/payments` |
| Logistics | `logistics/` | `/api/v1/logistics` |
| Documents | `document/` | `/api/v1/orders/:id/documents` |
| Admin | `admin/` | `/api/v1/admin` |

---

## Example: Auth Module

```
modules/auth/
├── routes/auth.routes.ts
├── controller/auth.controller.ts
├── service/auth.service.ts
├── repository/auth.repository.ts
├── model/auth.model.ts
├── schema/auth.schema.ts
└── utils/auth.utils.ts
```

### Route Entry Point Pattern

```typescript
// routes/auth.routes.ts
import { AuthController } from "../controller/auth.controller";
import { AuthService } from "../service/auth.service";
import { AuthRepository } from "../repository/auth.repository";

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);
```

### Controller Pattern

```typescript
export class AuthController extends BaseController {
  constructor(private readonly authService: AuthService) {
    super();
  }

  register = async (req: AuthRequest, res: Response): Promise<Response> => {
    const user = await this.authService.register(req.body);
    return this.created(res, user);
  };
}
```

### Service Pattern

```typescript
export class AuthService extends BaseService {
  constructor(private readonly authRepository: AuthRepository) {
    super();
  }

  async register(input: RegisterInputModel): Promise<AuthUserModel> {
    // business logic here
  }
}
```

---

## Request Flow

```
HTTP Request
    │
    ▼
auth.routes.ts          ← ValidateUtil (Zod) + AuthMiddleware
    │
    ▼
AuthController          ← Parses req, calls service, formats response
    │
    ▼
AuthService             ← Business rules, throws AppError
    │
    ▼
AuthRepository          ← Prisma DB queries
    │
    ▼
PostgreSQL
```

---

## Adding a New Module

1. Create folder: `modules/<usecase>/`
2. Add files: `<usecase>.model.ts`, `<usecase>.schema.ts`, `<usecase>.repository.ts`, `<usecase>.service.ts`, `<usecase>.controller.ts`, `<usecase>.routes.ts`
3. Wire DI in `<usecase>.routes.ts`
4. Register routes in `app.ts`
5. Document endpoints in `docs/API_DESIGN.md`
