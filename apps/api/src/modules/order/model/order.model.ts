import { ComplianceCheckResultModel } from "../../compliance/model/compliance.model";

export type OrderStatusModel =
  | "PENDING"
  | "COMPLIANCE_HOLD"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface ShippingAddressModel {
  fullName: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

// Manual logistics pipeline stages — stand in for real DHL/FedEx tracking
// webhooks until that integration lands (see docs/CLIENT_REQUIREMENTS.md).
export type ShipmentStatusModel =
  | "PENDING"
  | "LABEL_CREATED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "CUSTOMS"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "EXCEPTION";

export interface ShipmentEventModel {
  id: string;
  status: ShipmentStatusModel;
  location: string;
  note?: string;
  createdById?: string;
  createdAt: string;
}

export interface ShipmentInfoModel {
  carrier: string;
  trackingNumber: string | null;
  status: ShipmentStatusModel;
  currentLocation: string | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  /** Full checkpoint history, oldest first — what the progress bar renders. */
  events: ShipmentEventModel[];
}

export interface AdvanceShipmentInputModel {
  status: ShipmentStatusModel;
  location: string;
  note?: string;
}

export type ComplianceReviewDecisionModel = "APPROVED" | "REJECTED";

export interface ComplianceReviewModel {
  decision: ComplianceReviewDecisionModel;
  note?: string;
  reviewedById: string;
  reviewedAt: string;
}

export interface OrderPartyModel {
  id: string;
  fullName: string;
  email: string;
  companyName?: string;
}

export interface OrderProductSummaryModel {
  id: string;
  title: string;
  category: string;
  /** Freshly signed, directly displayable URL for the product's first photo
   *  (same private-bucket pattern as ProductModel.imageUrls) — resolved by
   *  the service layer, undefined if the product has no photos. */
  imageUrl?: string;
}

export interface OrderModel {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  shippingCost: number;
  totalAmount: number;
  currency: string;
  status: OrderStatusModel;
  isInternational: boolean;
  shippingAddress: ShippingAddressModel;
  complianceResult: ComplianceCheckResultModel;
  /** Set once an admin resolves a COMPLIANCE_HOLD — approving releases the
   *  order back to PENDING (buyer can pay), rejecting cancels it. Without
   *  this, a held order has no way to ever leave that state. */
  complianceReview?: ComplianceReviewModel;
  shipment?: ShipmentInfoModel;
  product: OrderProductSummaryModel;
  buyer: OrderPartyModel;
  seller: OrderPartyModel;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewComplianceInputModel {
  decision: ComplianceReviewDecisionModel;
  note?: string;
}

export interface CreateOrderInputModel {
  productId: string;
  quantity: number;
  shippingAddress: ShippingAddressModel;
}

export interface ShipOrderInputModel {
  trackingNumber: string;
  carrier: string;
}

export interface OrderListQueryModel {
  page?: number;
  limit?: number;
  status?: OrderStatusModel;
}
