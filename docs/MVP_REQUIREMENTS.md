# MVP Requirements — SKYAI

> Version 1.0 · Phase 1 Delivery Scope

---

## 1. Vision

Deliver a working end-to-end trade platform where a **seller** can list products, a **buyer** can discover and purchase them internationally, and the system handles compliance checks, payment, shipping quotes, and trade documentation — all in one place.

---

## 2. User Roles

| Role | Description |
|------|-------------|
| **Guest** | Browse marketplace, view product details |
| **Buyer** | Register, purchase, track orders, download documents |
| **Seller** | Register, create listings, manage inventory, fulfill orders |
| **Admin** | Manage users, moderate listings, view platform analytics |

---

## 3. MVP Feature Modules

### 3.1 Authentication & User Management

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-01 | Email/password registration with email verification | P0 |
| AUTH-02 | Login / logout with JWT session | P0 |
| AUTH-03 | Role selection at signup (Buyer / Seller) | P0 |
| AUTH-04 | Password reset flow | P1 |
| AUTH-05 | OAuth (Google) login | P2 |

**Acceptance Criteria:**
- User can register, verify email, and log in
- Protected routes redirect unauthenticated users
- Seller and Buyer see role-appropriate dashboards

---

### 3.2 Marketplace

| ID | Requirement | Priority |
|----|-------------|----------|
| MKT-01 | Seller can create product listings (title, description, price, images, category, origin country) | P0 |
| MKT-02 | Seller can edit / deactivate listings | P0 |
| MKT-03 | Buyer can browse listings with pagination | P0 |
| MKT-04 | Search by keyword and filter by category / country | P0 |
| MKT-05 | Product detail page with seller info | P0 |
| MKT-06 | Shopping cart (single seller per checkout in MVP) | P1 |

**Acceptance Criteria:**
- Seller publishes a listing visible on marketplace within 30 seconds
- Buyer finds listing via search and views full details

---

### 3.3 Trade Compliance

| ID | Requirement | Priority |
|----|-------------|----------|
| CMP-01 | HS code field on product listing (manual entry + lookup) | P0 |
| CMP-02 | Restricted destination country flag on checkout | P0 |
| CMP-03 | Compliance summary shown before order confirmation | P0 |
| CMP-04 | Admin-configurable restricted country list | P1 |
| CMP-05 | Export license requirement flag per HS code | P2 |

**Acceptance Criteria:**
- System blocks or warns checkout when destination is restricted
- Compliance summary displays HS code, origin, destination, and any flags

---

### 3.4 AI Assistant

| ID | Requirement | Priority |
|----|-------------|----------|
| AI-01 | Generate product description from title + category | P0 |
| AI-02 | Suggest HS code from product description | P0 |
| AI-03 | Compliance risk summary for a product + destination pair | P1 |
| AI-04 | Chat-style trade assistant (basic Q&A) | P2 |

**Acceptance Criteria:**
- Seller clicks "Generate Description" and receives AI draft within 5 seconds
- HS code suggestion returns at least one match with confidence score

---

### 3.5 Orders & Payments

| ID | Requirement | Priority |
|----|-------------|----------|
| PAY-01 | Buyer creates order from product listing | P0 |
| PAY-02 | Stripe Checkout integration (USD in MVP) | P0 |
| PAY-03 | Order status lifecycle: Pending → Paid → Shipped → Delivered | P0 |
| PAY-04 | Seller order notification | P1 |
| PAY-05 | PayPal integration | P2 |

**Acceptance Criteria:**
- Buyer completes Stripe payment and order status updates to "Paid"
- Seller sees new order in dashboard

---

### 3.6 Logistics

| ID | Requirement | Priority |
|----|-------------|----------|
| LOG-01 | Buyer enters shipping address at checkout | P0 |
| LOG-02 | Display estimated shipping cost (flat rate or DHL quote stub) | P0 |
| LOG-03 | Seller marks order as shipped with tracking number | P0 |
| LOG-04 | Buyer views tracking status on order page | P1 |
| LOG-05 | Live DHL / FedEx rate & tracking API integration | P2 |

**Acceptance Criteria:**
- Shipping cost shown before payment
- Tracking number visible on order detail after seller ships

---

### 3.7 Trade Documentation

| ID | Requirement | Priority |
|----|-------------|----------|
| DOC-01 | Auto-generate commercial invoice PDF on paid order | P0 |
| DOC-02 | Auto-generate packing list PDF | P0 |
| DOC-03 | Buyer & seller can download documents from order page | P0 |
| DOC-04 | Certificate of Origin template (manual fields) | P2 |

**Acceptance Criteria:**
- PDFs generated within 10 seconds of payment confirmation
- Documents include order details, HS codes, origin/destination countries

---

### 3.8 Admin Dashboard

| ID | Requirement | Priority |
|----|-------------|----------|
| ADM-01 | View all users with role filter | P1 |
| ADM-02 | Moderate / deactivate listings | P1 |
| ADM-03 | View all orders with status filter | P1 |
| ADM-04 | Manage restricted countries list | P1 |

---

## 4. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Performance** | Page load < 2s; API response < 500ms (p95) |
| **Security** | HTTPS, JWT auth, input validation, rate limiting |
| **Scalability** | Stateless API, horizontal scaling ready |
| **Availability** | 99.5% uptime target |
| **Compliance** | GDPR-ready data handling; PCI via Stripe |

---

## 5. Out of Scope (MVP)

- Multi-seller cart / split payments
- Multi-currency pricing (USD only in MVP)
- Flutter mobile app
- Real-time chat between buyer and seller
- Advanced analytics & reporting
- Customs brokerage integration
- Multi-language UI

---

## 6. Success Metrics

| Metric | Target |
|--------|--------|
| Seller onboarding → first listing | < 10 minutes |
| Buyer search → purchase | < 5 minutes |
| Payment success rate | > 95% |
| Document generation success | > 99% |
| Compliance check coverage | 100% of orders |

---

## 7. User Stories (Summary)

```
As a Seller,
  I want to list my product with AI-generated descriptions and HS codes,
  so that I can reach global buyers compliantly.

As a Buyer,
  I want to search products, see compliance info, pay securely, and track my shipment,
  so that I can import goods with confidence.

As an Admin,
  I want to manage users, listings, and compliance rules,
  so that the platform remains safe and trustworthy.
```
