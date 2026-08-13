import type { ComplianceCheckResult } from "./compliance";

export enum OrderStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export enum DocumentType {
  INVOICE = "INVOICE",
  PACKING_LIST = "PACKING_LIST",
  CERTIFICATE_OF_ORIGIN = "CERTIFICATE_OF_ORIGIN",
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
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
  shippingAddress: ShippingAddress;
  complianceResult: ComplianceCheckResult;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  productId: string;
  quantity: number;
  shippingAddress: ShippingAddress;
}

export interface TradeDocument {
  id: string;
  orderId: string;
  type: DocumentType;
  fileUrl: string;
  generatedAt: string;
}
