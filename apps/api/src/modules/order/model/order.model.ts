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

export interface ShipmentInfoModel {
  carrier: string;
  trackingNumber: string | null;
  status: "PENDING" | "IN_TRANSIT" | "DELIVERED";
  shippedAt: string | null;
  deliveredAt: string | null;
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
  shipment?: ShipmentInfoModel;
  createdAt: string;
  updatedAt: string;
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
