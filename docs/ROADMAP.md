# Product Roadmap — SKYAI

---

## Phase 1 — MVP (Weeks 1–8)

**Goal:** End-to-end trade flow — list, buy, pay, ship, document.

| Week | Deliverable |
|------|-------------|
| 1–2 | Project setup, auth, user roles, database schema |
| 3–4 | Marketplace (CRUD listings, search, product pages) |
| 5 | Compliance module (HS codes, restricted countries) |
| 5 | AI integration (description generation, HS code suggestion) |
| 6 | Orders + Stripe checkout + webhooks |
| 7 | Logistics (shipping quotes, tracking) + document PDF generation |
| 8 | Admin dashboard, QA, deployment, launch |

**Exit Criteria:**
- Seller can list → Buyer can purchase → Documents generated → Order tracked

---

## Phase 2 — Growth (Weeks 9–16)

| Feature | Description |
|---------|-------------|
| Flutter mobile app | Buyer & seller mobile experience |
| Multi-currency | Support EUR, GBP, CAD pricing |
| PayPal integration | Alternative payment method |
| Live carrier APIs | DHL & FedEx real-time rates & tracking |
| Seller analytics | Sales dashboard, revenue charts |
| Email notifications | Order updates, shipping alerts |
| OAuth login | Google, Apple sign-in |
| Multi-language UI | i18n framework (EN, ES, FR) |

---

## Phase 3 — Scale (Weeks 17–24)

| Feature | Description |
|---------|-------------|
| Multi-seller cart | Buy from multiple sellers in one checkout |
| Escrow payments | Hold funds until delivery confirmed |
| Advanced compliance | Automated export license detection |
| AI trade assistant | Full conversational compliance advisor |
| Customs brokerage API | Third-party customs clearance integration |
| B2B features | Bulk orders, negotiated pricing, RFQ |
| Marketplace reviews | Buyer/seller ratings and reviews |
| Subscription tiers | Premium seller plans |

---

## Phase 4 — Enterprise (Weeks 25+)

| Feature | Description |
|---------|-------------|
| White-label platform | Custom-branded instances for enterprise clients |
| API marketplace | Public API for third-party integrations |
| Advanced analytics | Trade flow analytics, compliance reporting |
| ERP integrations | SAP, Oracle connector adapters |
| Blockchain trade docs | Verifiable document authenticity |
| Regional expansion | Localized compliance for APAC, LATAM, MEA |

---

## Technical Debt & Infrastructure (Ongoing)

| Item | Priority | Phase |
|------|----------|-------|
| Comprehensive test coverage (>80%) | High | Phase 1 |
| Sentry error monitoring | High | Phase 1 |
| Redis caching layer | Medium | Phase 2 |
| Background job queue (BullMQ) | Medium | Phase 2 |
| CDN for static assets & documents | Medium | Phase 2 |
| Database read replicas | Low | Phase 3 |
| Kubernetes migration | Low | Phase 4 |

---

## KPIs by Phase

| Phase | Users | GMV | Listings |
|-------|-------|-----|----------|
| MVP | 50 beta users | $10K | 100 |
| Growth | 500 | $100K | 1,000 |
| Scale | 5,000 | $1M | 10,000 |
| Enterprise | 50,000 | $10M+ | 100,000+ |
