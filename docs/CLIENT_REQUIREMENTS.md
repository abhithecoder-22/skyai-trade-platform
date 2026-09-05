# Client Requirements — SKYAI E-Commerce MVP

> Source: Omar Tunkara ↔ Abhijeet Kumar Singh correspondence, Aug 29–31, 2026.
> Status: **Interim reference.** Omar is preparing a formal MVP specification /
> acceptance-criteria document — once shared, that document supersedes this one.
> Until then, this is the single place capturing what Omar has asked for.

---

## 1. Current instruction: validate, don't expand

Omar's explicit direction for this stage:

- Review the **existing** MVP end-to-end — core user journey, database
  functionality, authentication, deployed version (if any).
- Categorize each of the 9 scope areas below as **Working / Partially
  Implemented / Missing**, with notes on gaps.
- **Do not build new features yet.** Next development phase and priorities
  get defined only after investment is secured and the formal spec is in hand.

---

## 2. Scope change (supersedes earlier direction)

| Change | Detail |
|---|---|
| **CBAM removed** | CBAM (carbon border adjustment / broader trade-compliance work) is **no longer part of this e-commerce project**. It now lives in a separate "SKYAI compliance project." Do not build, reference, or wire it into this codebase. *(Confirmed: no CBAM code currently exists in this repo — nothing to remove, just keep it out.)* |
| **Order Compliance stays** | A narrower, order-scoped compliance check remains a **core feature**: before an order is processed/fulfilled, the system checks it against relevant compliance requirements (based on product, destination, and transaction data). This is not CBAM — it's compliance built into the order lifecycle. |
| **Platform is no longer "international-only"** | Originally scoped as a cross-border trade platform. Now must support **both**: |
| — Domestic commerce | Orders/transactions within the same country. |
| — International commerce | Cross-border orders, with additional customs, regulatory, shipping, and compliance requirements captured and checked. |

This changes the framing of the whole product: **SKYAI is now a domestic +
international commerce platform, with Order Compliance built into the order
lifecycle** — not an international-trade-only platform with compliance
bolted on.

---

## 3. The 9 MVP areas (Omar's review checklist)

This is the exact list Omar wants the current implementation assessed
against. Each should be scored **Working / Partial / Missing** with notes.

| # | Area | What it covers |
|---|------|-----------------|
| 1 | **User accounts** | Registration, login, authentication, user profiles |
| 2 | **Marketplace / product catalogue** | Sellers list products; customers browse/search |
| 3 | **Product/order flow** | Product selection → cart → checkout → order creation |
| 4 | **Domestic commerce** | System supports orders within the same country |
| 5 | **International commerce** | System supports cross-border orders and captures the extra info international fulfillment needs |
| 6 | **Order Compliance** | Before an order proceeds to fulfillment, identify relevant compliance requirements/issues based on order, destination, product, and transaction info |
| 7 | **Order management** | Customers and sellers can see order status and basic order info |
| 8 | **Admin/control layer** | Manage users, products, orders, and compliance results |
| 9 | **Scalable architecture** | Structured so logistics, payments, more advanced compliance, and other commerce services can be added later |

---

## 4. End-to-end user journey Omar wants demonstrated

Mapped from areas 1–3, 6, 7 above — this is the flow the MVP walkthrough
should be able to show working, for **both** a domestic and an international
order:

1. **Account** — a buyer and a seller can each register, log in, and see a
   role-appropriate profile/dashboard.
2. **Listing** — a seller creates a product listing that appears in the
   marketplace catalogue.
3. **Discovery** — a buyer browses/searches the marketplace and opens a
   product.
4. **Cart & checkout** — buyer adds the product to a cart and proceeds to
   checkout, providing order details.
5. **Domestic vs. international branch** — the order is created either as a
   same-country (domestic) order, or a cross-border (international) order
   that captures whatever extra data international fulfillment requires
   (e.g. destination country, customs-relevant product info).
6. **Order Compliance check** — before the order can proceed to fulfillment,
   the system evaluates it against relevant compliance requirements
   (based on product + destination + transaction) and surfaces the result.
7. **Order created** — the order is recorded with a status.
8. **Order visibility** — both the buyer and the seller can view the order
   and its current status.
9. **Admin oversight** — an admin can view/manage the users, products,
   orders, and compliance results involved in the above.

The review should confirm which of these 9 steps actually work end-to-end
today, which are partially wired (e.g. UI exists but no backend logic, or
vice versa), and which don't exist yet — plus whether there's a deployed
environment where this can be demonstrated, or it's local-only.

---

## 5. Explicitly out of scope right now

- CBAM / broader carbon-border or trade-compliance functionality (moved to
  the separate SKYAI compliance project).
- Any new feature building beyond validating the 9 areas above.
- Expanding logistics, payments, or advanced compliance beyond what's
  already scaffolded — those are acknowledged as "add later" items under
  the scalable-architecture requirement (#9), not MVP-review blockers.

---

## 6. Open questions for Omar (not yet answered)

These block a fully confident review/implementation and should be resolved
via the formal spec doc or directly with Omar:

1. **Order Compliance rules** — what specific checks should run per order
   (restricted-country list, HS-code-based restrictions, sanctioned-party
   screening, product licensing)? Where does reference data come from —
   licensed provider/API, or a rule set Omar supplies?
2. **Compliance failure behavior** — should a failed check block the order,
   flag it for admin review, or just warn the buyer/seller?
3. **Domestic vs. international definition** — is it purely
   buyer-country == seller-country, or is there a configurable "home
   country" for the platform?
4. **International data capture** — exact field set needed (customs value,
   HS code, country of origin, importer of record, etc.)?
5. **CBAM boundary** — is there a separate SKYAI compliance repo/project to
   be aware of, so nothing gets duplicated or accidentally coupled?
6. **Admin compliance management** — does "manage compliance results" mean
   view-only, override/re-run, or a full audit log?
7. **Scalable architecture expectation** — is the current modular
   Express structure (controller/service/repository per module) sufficient,
   or does Omar expect compliance to be isolated as its own service
   boundary now, anticipating it living alongside the separate SKYAI
   compliance project later?
8. **Deployed version** — is there a staging/production environment to
   demonstrate, or is the walkthrough local-only for now?

---

## 7. Open engineering follow-ups (implementation team notes)

Not from Omar directly — internal notes for whoever picks up development,
so decisions made during environment setup aren't lost.

| Item | Status | Note |
|---|---|---|
| **Payment provider: Razorpay, not Stripe** | ✅ Implemented | Stripe isn't available for India-based payouts, so it was never wired up. Real Razorpay checkout + webhook integration built instead (see §7 entry below) — Stripe env vars/fields left in place but unused. |
| **Auth — now real** | ✅ Fixed | Was fully stubbed: no password check, no real JWT, hardcoded placeholder user on every request, and `AuthRepository` never touched the database at all (fabricated in-memory responses). Rewrote `auth.middleware.ts` / `auth.service.ts` / `auth.utils.ts` / `auth.repository.ts` to do real bcrypt password hashing, real JWT sign/verify via `JWT_SECRET`, and real Prisma persistence. Verified end-to-end against the live Supabase DB: register → real 60-char bcrypt hash persisted → wrong password rejected (401) → correct password issues a real JWT → protected route + role-gated route (`SELLER`-only product creation) both enforce correctly on a garbage/expired token. Schema change: added `User.passwordHash`, made `User.supabaseId` optional (frontend talks to our API directly, not Supabase Auth — no reason to fake a Supabase ID). |
| **Root `dev` script didn't load `.env`** | ✅ Fixed | Separate bug uncovered while fixing auth: `npm run dev` → `turbo run dev` never loaded the root `.env` (unlike `db:*` scripts, which already wrapped with `dotenv -e .env --`), so `DATABASE_URL` etc. were never in the API process's environment. Went unnoticed because every repository was stubbed and never actually connected to the DB. Fixed in two parts: (1) root `package.json` `dev` script now wraps with `dotenv -e .env --`, matching the existing `db:*` convention; (2) `turbo.json` now sets `"envMode": "loose"` — **Turbo 2.x strips env vars from tasks by default** (strict mode, for cache-hash reproducibility) unless explicitly declared, which was silently discarding everything the wrapper set. Confirmed via a temporary debug log that `DATABASE_URL` was reaching the parent process but not the child task before this fix. |
| **Product, Compliance, Order, Admin — now real** | ✅ Fixed | Same pattern as auth: all four repositories were fabricating in-memory data with no Prisma calls. Rewrote `ProductRepository`, `ComplianceRepository`, `OrderRepository`, `AdminRepository` against the real DB. **Order Compliance (requirement #6) had zero implementation** — `OrderService.create()` never called the compliance service at all; pricing/seller/compliance were hardcoded placeholders inside the repository stub. Rebuilt as real orchestration in `OrderService`: looks up the real product, computes `isInternational` (destination country vs. product origin country — the domestic/international distinction from the revised scope), runs a real compliance check against the seeded `hs_codes`/`restricted_countries` tables, and sets order status to `PENDING` or a new `COMPLIANCE_HOLD` status accordingly. `OrderService.ship()` now hard-blocks fulfillment on any order that is compliance-held or `allowed:false` — directly implementing "before an order proceeds to fulfillment, identify relevant compliance requirements/issues." Schema additions: `Order.isInternational`, `OrderStatus.COMPLIANCE_HOLD`. |
| **Verified end-to-end against live Supabase** | ✅ | Domestic order (US→US): `isInternational:false`, real HS-code license warning surfaced. International order (US→DE, unrestricted): `isInternational:true`, allowed. Sanctioned-destination order (US→KP): correctly set to `COMPLIANCE_HOLD`, `allowed:false`, real reason ("Comprehensive trade sanctions") pulled from seeded data — and a ship attempt on it is correctly rejected (422). Public marketplace listing returns the real created product. Buyer order list correctly scoped to only their own orders (seller/admin scoping also implemented). Admin `/stats` and `/users` return real counts pulled live from the DB. |
| **Placeholder shipping cost** | Known simplification | Real carrier-rate integration (DHL/FedEx) is still deferred per the roadmap, so `OrderService` uses a flat placeholder ($10 domestic / $45 international) rather than `LogisticsUtils`' hardcoded quotes, which were unused and disconnected from order pricing entirely. Revisit once real logistics rates are wired up. |
| **Payment (Razorpay) — now real** | ✅ Fixed | Full checkout flow rebuilt against the real Razorpay API (test mode). `POST /payments/checkout` creates a real Razorpay order via the SDK and persists a `Payment` row; is idempotent (repeat calls on a still-pending payment return the same Razorpay order instead of creating duplicates) and refuses checkout on an already-paid or compliance-held order. `POST /payments/webhook` verifies the `X-Razorpay-Signature` HMAC against the raw request body (rejects invalid signatures with 401 — verified with a deliberately wrong signature), and on `payment.captured` marks the payment `COMPLETED` and transitions the order to `PAID`; `payment.failed` marks the payment `FAILED` without advancing the order. Model shape intentionally differs from the old Stripe-shaped placeholder: Razorpay Checkout is a client-side widget, not a redirect URL, so the endpoint returns `{razorpayOrderId, razorpayKeyId, amount, currency}` — the frontend loads Razorpay's `checkout.js` and opens the widget directly with these. Schema: added `Payment.razorpayOrderId` / `razorpayPaymentId` (Stripe fields left in place, unused, per the earlier provider decision). **Verified end-to-end live**: real order created via Razorpay's API → simulated webhook with a correctly-signed payload → order flips to `PAID` → seller successfully ships it → `SHIPPED`. |
| **Document generation — now real** | ✅ Fixed | `DocumentRepository` wired to Prisma. `DocumentService` generates real invoice/packing-list PDFs (`pdfkit`) with real order/buyer/seller data, uploads them privately to S3, and serves them via short-lived signed URLs (not public). Auto-triggered on `payment.captured`. Verified: real PDF downloaded and rendered correctly with real order data. |
| **Logistics quotes** | Improved, still a placeholder | `LogisticsUtils` now computes a real weight/route-based formula (domestic vs. international base rate + per-kg cost) instead of two hardcoded numbers — responds correctly to input, but isn't calling a real DHL/FedEx API yet (deferred pending those API keys, which you said you'd get later). |
| **AI, live DHL/FedEx rates** | Placeholder-only | No AI provider calls, no real carrier API calls. Consistent with these being explicitly deferred items, not MVP blockers. |
| **Admin user creation** | No signup path exists | `register` only accepts `BUYER`/`SELLER` (matches the original MVP scope, which didn't call for public admin signup). Promoting a user to `ADMIN` currently requires a direct DB update — worth deciding whether that's fine long-term (ops-only) or if Omar wants an admin-invite flow. |
| **Dashboard UI — now built** | ✅ Fixed | Buyer/seller/admin dashboards were empty "coming soon" placeholders; now real, working UIs backed by the APIs above: product detail + Buy Now → order creation, order detail with compliance display + Razorpay Pay Now widget + document downloads, seller listing management (create/edit/deactivate) + order fulfillment, admin stats/users/products/orders management. Includes search/filter + pagination throughout (previously every list silently showed only page 1 with no controls). Verified visually end-to-end via headless Chromium — no console errors. |
| **Automated tests** | ✅ Added | Zero tests existed before this session despite `vitest` being configured. Added 45 tests across 7 files covering the exact logic rebuilt above: auth (hashing, JWT, register/login edge cases, change/forgot/reset password), compliance gating, order compliance orchestration (the core new business logic), payment webhook signature verification, product ownership enforcement. |
| **Account basics** | ✅ Added | Profile editing (name/company/country), authenticated change-password, and forgot/reset-password were entirely missing. Now real — **with one caveat**: no email provider is configured, so the reset link is logged server-side rather than emailed. The token mechanism (generation, hashing, one-hour expiry, one-time consumption) is fully real and tested; only the delivery transport needs a real email service (SendGrid/Postmark/SMTP) wired in before this is genuinely usable by end users. Email verification at registration has the same blocker and was not built for the same reason — not worth half-building a second parallel "fake email" feature. |

---

## 8. Relationship to existing docs

- [`MVP_REQUIREMENTS.md`](./MVP_REQUIREMENTS.md) is the **original** scope
  doc (international-trade-only framing, includes full "Trade Compliance"
  module). It predates this scope change and should be read alongside this
  document, not in place of it — several of its assumptions (international
  only, HS-code/restricted-country compliance as a listing-time feature)
  are superseded by §2 and §3 above.
- Once Omar shares the formal specification/acceptance-criteria document,
  it becomes the primary reference and this file should be reconciled
  against it.
