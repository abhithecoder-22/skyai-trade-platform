# Database Schema — SKYAI

> Version 1.0 · PostgreSQL via Prisma ORM

---

## Entity Relationship Diagram

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│   User   │──1:N──│ Product  │──1:N──│  Order   │
└──────────┘       └──────────┘       └────┬─────┘
     │                                      │
     │                              ┌───────┴───────┐
     │                              │               │
     │                         ┌────▼────┐    ┌─────▼─────┐
     │                         │ Payment │    │ Document  │
     │                         └─────────┘    └───────────┘
     │                              │
     │                         ┌────▼────┐
     └─────────────────────────│ Shipment│
                               └─────────┘

┌──────────────────┐    ┌──────────────────┐
│ RestrictedCountry│    │     HsCode       │
└──────────────────┘    └──────────────────┘
```

---

## Enums

```prisma
enum UserRole {
  BUYER
  SELLER
  ADMIN
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
}

enum ProductStatus {
  DRAFT
  ACTIVE
  INACTIVE
  REJECTED
}

enum OrderStatus {
  PENDING
  PAID
  SHIPPED
  DELIVERED
  CANCELLED
  REFUNDED
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

enum DocumentType {
  INVOICE
  PACKING_LIST
  CERTIFICATE_OF_ORIGIN
}

enum ShipmentStatus {
  PENDING
  IN_TRANSIT
  DELIVERED
}
```

---

## Core Models

### User

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| email | String | Unique |
| fullName | String | |
| role | UserRole | BUYER, SELLER, ADMIN |
| status | UserStatus | Default: ACTIVE |
| supabaseId | String | Unique, links to Supabase Auth |
| companyName | String? | Optional for sellers |
| country | String? | ISO 3166-1 alpha-2 |
| createdAt | DateTime | |
| updatedAt | DateTime | |

---

### Product

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| sellerId | UUID | FK → User |
| title | String | |
| description | Text | |
| price | Decimal | |
| currency | String | Default: USD |
| category | String | |
| originCountry | String | ISO country code |
| hsCode | String? | Harmonized System code |
| weight | Decimal? | |
| weightUnit | String? | KG, LB |
| images | String[] | S3 URLs |
| status | ProductStatus | Default: DRAFT |
| createdAt | DateTime | |
| updatedAt | DateTime | |

**Indexes:** `sellerId`, `category`, `originCountry`, `status`, full-text on `title + description`

---

### Order

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| buyerId | UUID | FK → User |
| sellerId | UUID | FK → User |
| productId | UUID | FK → Product |
| quantity | Int | |
| unitPrice | Decimal | Snapshot at order time |
| shippingCost | Decimal | |
| totalAmount | Decimal | |
| currency | String | Default: USD |
| status | OrderStatus | Default: PENDING |
| shippingAddress | JSON | Full address object |
| complianceResult | JSON | Snapshot of compliance check |
| createdAt | DateTime | |
| updatedAt | DateTime | |

---

### Payment

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| orderId | UUID | FK → Order, unique |
| stripeSessionId | String? | |
| stripePaymentIntentId | String? | |
| amount | Decimal | |
| currency | String | |
| status | PaymentStatus | Default: PENDING |
| paidAt | DateTime? | |
| createdAt | DateTime | |

---

### Shipment

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| orderId | UUID | FK → Order, unique |
| carrier | String | DHL, FedEx, etc. |
| trackingNumber | String? | |
| status | ShipmentStatus | Default: PENDING |
| estimatedDelivery | DateTime? | |
| shippedAt | DateTime? | |
| deliveredAt | DateTime? | |

---

### Document

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| orderId | UUID | FK → Order |
| type | DocumentType | INVOICE, PACKING_LIST, etc. |
| fileUrl | String | S3 URL |
| generatedAt | DateTime | |

---

### HsCode (Reference Data)

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| code | String | Unique, e.g. "0901.11" |
| description | Text | |
| chapter | String | |
| requiresLicense | Boolean | Default: false |

---

### RestrictedCountry

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | Primary key |
| countryCode | String | ISO code |
| hsCodePattern | String? | Optional pattern match |
| reason | Text | |
| isActive | Boolean | Default: true |

---

## Prisma Schema Location

Full schema: `packages/database/prisma/schema.prisma`

---

## Migration Strategy

1. Initial migration creates all core tables
2. Seed script populates HS codes and restricted countries
3. All schema changes via Prisma migrations (`npm run db:migrate`)
4. Never edit migration files manually after deployment

---

## Data Retention

| Data | Retention |
|------|-----------|
| User accounts | Until deletion request (GDPR) |
| Orders & payments | 7 years (trade compliance) |
| Documents | Linked to order retention |
| AI request logs | 90 days |
| Session tokens | 7 days (configurable) |
