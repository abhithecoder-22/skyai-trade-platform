import type { ApiPaginatedResponse, ApiSuccessResponse } from "../shared/api.model";

export type OrderStatus =
  | "PENDING"
  | "COMPLIANCE_HOLD"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface ComplianceResult {
  allowed: boolean;
  warnings: string[];
  requiresLicense: boolean;
  restrictedReason: string | null;
}

// Manual logistics pipeline — stands in for real DHL/FedEx tracking webhooks
// until that integration is built. An admin moves a shipment forward one
// checkpoint at a time via PATCH /orders/:id/shipment/advance.
export type ShipmentStatus =
  | "PENDING"
  | "LABEL_CREATED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "CUSTOMS"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "EXCEPTION";

export interface ShipmentEvent {
  id: string;
  status: ShipmentStatus;
  location: string;
  note?: string;
  createdById?: string;
  createdAt: string;
}

export interface ShipmentInfo {
  carrier: string;
  trackingNumber: string | null;
  status: ShipmentStatus;
  currentLocation: string | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  /** Full checkpoint history, oldest first — what the progress bar renders. */
  events: ShipmentEvent[];
}

export type ComplianceReviewDecision = "APPROVED" | "REJECTED";

export interface ComplianceReview {
  decision: ComplianceReviewDecision;
  note?: string;
  reviewedById: string;
  reviewedAt: string;
}

export interface OrderParty {
  id: string;
  fullName: string;
  email: string;
  companyName?: string;
}

export interface OrderProductSummary {
  id: string;
  title: string;
  category: string;
  imageUrl?: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  shippingCost: number;
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  isInternational: boolean;
  shippingAddress: ShippingAddress;
  complianceResult: ComplianceResult;
  /** Set once an admin resolves a COMPLIANCE_HOLD — the only way one ever
   *  leaves that status, since neither buyer nor seller can act on it. */
  complianceReview?: ComplianceReview;
  shipment?: ShipmentInfo;
  product: OrderProductSummary;
  buyer: OrderParty;
  seller: OrderParty;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  productId: string;
  quantity: number;
  shippingAddress: ShippingAddress;
}

export interface ShipOrderRequest {
  trackingNumber: string;
  carrier: string;
}

export interface AdvanceShipmentRequest {
  status: Exclude<ShipmentStatus, "PENDING">;
  location: string;
  note?: string;
}

export interface ReviewComplianceRequest {
  decision: ComplianceReviewDecision;
  note?: string;
}

export type OrderDetailResponse = ApiSuccessResponse<Order>;
export type OrderListResponse = ApiPaginatedResponse<Order>;
