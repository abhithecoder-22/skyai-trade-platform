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

export interface ShipmentInfo {
  carrier: string;
  trackingNumber: string | null;
  status: "PENDING" | "IN_TRANSIT" | "DELIVERED";
  shippedAt: string | null;
  deliveredAt: string | null;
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
  shipment?: ShipmentInfo;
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

export type OrderDetailResponse = ApiSuccessResponse<Order>;
export type OrderListResponse = ApiPaginatedResponse<Order>;
