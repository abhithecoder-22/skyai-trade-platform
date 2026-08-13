# Frontend Architecture — SKYAI Web

> Next.js 14 · RTK Query · Module-based folders

---

## Folder Structure

Every layer uses **module folders** — same pattern as `components/`:

```
apps/web/src/
├── app/                          # Next.js routes (thin pages)
│
├── components/                   # UI grouped by module → feature
│   ├── auth/
│   │   ├── shared/
│   │   ├── login/
│   │   └── register/
│   ├── marketplace/browse/
│   ├── dashboard/buyer|seller|admin/
│   ├── home/
│   └── layout/
│
├── models/                       # Types grouped by module
│   ├── shared/                   # api.model.ts (common API types)
│   ├── auth/                     # auth.model.ts
│   ├── product/                  # product.model.ts
│   ├── order/                    # order.model.ts
│   └── index.ts
│
├── services/                     # RTK Query grouped by module
│   ├── shared/                   # baseApi.ts
│   ├── auth/                     # authApi.ts
│   ├── product/                  # productApi.ts
│   ├── order/                    # orderApi.ts
│   ├── store/                    # Redux store + provider
│   └── index.ts
│
└── utils/                        # Helpers grouped by module
    ├── shared/                   # cn, constants, supabase
    ├── auth/                     # token, roles
    └── index.ts
```

---

## Module Folder Rule

For any feature (e.g. **auth**), related files live in matching folders:

| Layer | Path | Files |
|-------|------|-------|
| Models | `models/auth/` | `auth.model.ts`, `index.ts` |
| Services | `services/auth/` | `authApi.ts`, `index.ts` |
| Utils | `utils/auth/` | `token.util.ts`, `roles.util.ts`, `index.ts` |
| Components | `components/auth/login/` | `LoginForm.tsx`, `LoginPageContent.tsx` |

---

## Import Examples

```typescript
// Module-specific imports
import type { LoginRequest } from "@/models/auth";
import { useLoginMutation } from "@/services/auth";
import { TokenUtil } from "@/utils/auth";

// Shared imports
import type { ApiSuccessResponse } from "@/models/shared";
import { baseApi } from "@/services/shared";
import { cn, APP_CONFIG } from "@/utils/shared";

// Barrel imports (still supported)
import { useLoginMutation } from "@/services";
import type { Product } from "@/models";
```

---

## RTK Query Pattern

```typescript
// services/auth/authApi.ts
import { baseApi } from "../shared/baseApi";
import type { LoginRequest, LoginResponse } from "@/models/auth";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
  }),
});
```

---

## Page Pattern

```typescript
// app/auth/login/page.tsx
import { LoginPageContent } from "@/components/auth/login";

export default function LoginPage() {
  return <LoginPageContent />;
}
```
