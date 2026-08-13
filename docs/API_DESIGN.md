# API Design — SKYAI

> Version 1.0 · Base URL: `/api/v1`

---

## Conventions

| Convention | Value |
|------------|-------|
| Base path | `/api/v1` |
| Auth header | `Authorization: Bearer <jwt>` |
| Content-Type | `application/json` |
| Pagination | `?page=1&limit=20` |
| Error format | `{ "error": { "code": "...", "message": "..." } }` |
| Success format | `{ "data": ..., "meta": { "page", "limit", "total" } }` |

---

## 1. Authentication

### POST `/auth/register`

Register a new user.

**Request:**
```json
{
  "email": "seller@example.com",
  "password": "SecurePass123!",
  "fullName": "Jane Seller",
  "role": "SELLER"
}
```

**Response `201`:**
```json
{
  "data": {
    "id": "uuid",
    "email": "seller@example.com",
    "fullName": "Jane Seller",
    "role": "SELLER"
  }
}
```

---

### POST `/auth/login`

**Request:**
```json
{
  "email": "seller@example.com",
  "password": "SecurePass123!"
}
```

**Response `200`:**
```json
{
  "data": {
    "token": "jwt-token",
    "user": { "id": "uuid", "email": "...", "role": "SELLER" }
  }
}
```

---

### GET `/auth/me`

Returns authenticated user profile. Requires auth.

---

## 2. Marketplace — Products

### GET `/products`

List products (public).

**Query params:** `search`, `category`, `country`, `page`, `limit`, `sort`

**Response `200`:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Organic Coffee Beans",
      "price": 24.99,
      "currency": "USD",
      "category": "Food & Beverage",
      "originCountry": "CO",
      "hsCode": "0901.11",
      "seller": { "id": "uuid", "fullName": "Jane Seller" },
      "images": ["https://..."],
      "status": "ACTIVE"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 150 }
}
```

---

### GET `/products/:id`

Product detail (public).

---

### POST `/products`

Create product listing. **Auth: SELLER**

**Request:**
```json
{
  "title": "Organic Coffee Beans",
  "description": "Premium arabica from Colombia",
  "price": 24.99,
  "currency": "USD",
  "category": "Food & Beverage",
  "originCountry": "CO",
  "hsCode": "0901.11",
  "weight": 1.0,
  "weightUnit": "KG",
  "images": ["https://..."]
}
```

---

### PATCH `/products/:id`

Update product. **Auth: SELLER (owner)**

---

### DELETE `/products/:id`

Deactivate product. **Auth: SELLER (owner)**

---

## 3. Compliance

### POST `/compliance/check`

Run compliance check for a product + destination.

**Request:**
```json
{
  "hsCode": "0901.11",
  "originCountry": "CO",
  "destinationCountry": "US"
}
```

**Response `200`:**
```json
{
  "data": {
    "allowed": true,
    "warnings": [],
    "requiresLicense": false,
    "restrictedReason": null
  }
}
```

---

### GET `/compliance/hs-codes/search?q=coffee`

Search HS code database.

---

### GET `/compliance/restricted-countries`

List restricted destination countries. **Auth: ADMIN to modify**

---

## 4. AI

### POST `/ai/generate-description`

**Auth: SELLER**

**Request:**
```json
{
  "title": "Organic Coffee Beans",
  "category": "Food & Beverage",
  "keywords": ["arabica", "colombia", "organic"]
}
```

**Response `200`:**
```json
{
  "data": {
    "description": "Premium single-origin arabica coffee beans..."
  }
}
```

---

### POST `/ai/suggest-hs-code`

**Auth: SELLER**

**Request:**
```json
{
  "description": "Premium arabica coffee beans from Colombia",
  "category": "Food & Beverage"
}
```

**Response `200`:**
```json
{
  "data": {
    "suggestions": [
      { "hsCode": "0901.11", "description": "Coffee, not roasted", "confidence": 0.92 }
    ]
  }
}
```

---

## 5. Orders

### POST `/orders`

Create order. **Auth: BUYER**

**Request:**
```json
{
  "productId": "uuid",
  "quantity": 2,
  "shippingAddress": {
    "fullName": "John Buyer",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "US"
  }
}
```

**Response `201`:**
```json
{
  "data": {
    "id": "uuid",
    "status": "PENDING",
    "totalAmount": 49.98,
    "shippingCost": 15.00,
    "complianceCheck": { "allowed": true, "warnings": [] }
  }
}
```

---

### GET `/orders`

List orders. **Auth: BUYER (own) / SELLER (received) / ADMIN (all)**

---

### GET `/orders/:id`

Order detail with documents and tracking.

---

### PATCH `/orders/:id/ship`

Mark as shipped. **Auth: SELLER**

**Request:**
```json
{
  "trackingNumber": "1234567890",
  "carrier": "DHL"
}
```

---

## 6. Payments

### POST `/payments/checkout`

Create Stripe checkout session. **Auth: BUYER**

**Request:**
```json
{
  "orderId": "uuid"
}
```

**Response `200`:**
```json
{
  "data": {
    "checkoutUrl": "https://checkout.stripe.com/..."
  }
}
```

---

### POST `/payments/webhook`

Stripe webhook endpoint (no auth — signature verified).

---

## 7. Logistics

### POST `/logistics/quote`

Get shipping quote.

**Request:**
```json
{
  "originCountry": "CO",
  "destinationCountry": "US",
  "weight": 2.0,
  "weightUnit": "KG"
}
```

**Response `200`:**
```json
{
  "data": {
    "quotes": [
      { "carrier": "DHL", "service": "Express", "cost": 45.00, "currency": "USD", "estimatedDays": 3 }
    ]
  }
}
```

---

## 8. Documents

### GET `/orders/:id/documents`

List generated documents for an order. **Auth: BUYER / SELLER**

**Response `200`:**
```json
{
  "data": [
    { "type": "INVOICE", "url": "https://...", "generatedAt": "2026-08-13T..." },
    { "type": "PACKING_LIST", "url": "https://...", "generatedAt": "2026-08-13T..." }
  ]
}
```

---

## 9. Admin

### GET `/admin/users`

List users. **Auth: ADMIN**

### PATCH `/admin/users/:id/status`

Activate/deactivate user. **Auth: ADMIN**

### PATCH `/admin/products/:id/status`

Approve/reject listing. **Auth: ADMIN**

### GET `/admin/stats`

Platform overview stats. **Auth: ADMIN**

---

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `FORBIDDEN` | 403 | Insufficient role permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Invalid request body |
| `COMPLIANCE_BLOCKED` | 422 | Destination restricted |
| `PAYMENT_FAILED` | 402 | Payment processing error |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
