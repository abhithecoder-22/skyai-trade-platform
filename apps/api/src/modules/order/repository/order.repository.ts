import { Prisma } from "@prisma/client";
import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import {
  ComplianceCheckResultModel,
} from "../../compliance/model/compliance.model";
import {
  OrderListQueryModel,
  OrderModel,
  ShipmentInfoModel,
  ShippingAddressModel,
} from "../model/order.model";

const withShipment = { include: { shipment: true } } as const;
type OrderRow = Awaited<ReturnType<typeof prisma.order.findFirstOrThrow<typeof withShipment>>>;

function toModel(row: OrderRow): OrderModel {
  const shipment: ShipmentInfoModel | undefined = row.shipment
    ? {
        carrier: row.shipment.carrier,
        trackingNumber: row.shipment.trackingNumber,
        status: row.shipment.status,
        shippedAt: row.shipment.shippedAt ? row.shipment.shippedAt.toISOString() : null,
        deliveredAt: row.shipment.deliveredAt ? row.shipment.deliveredAt.toISOString() : null,
      }
    : undefined;

  return {
    id: row.id,
    buyerId: row.buyerId,
    sellerId: row.sellerId,
    productId: row.productId,
    quantity: row.quantity,
    unitPrice: Number(row.unitPrice),
    shippingCost: Number(row.shippingCost),
    totalAmount: Number(row.totalAmount),
    currency: row.currency,
    status: row.status,
    isInternational: row.isInternational,
    shippingAddress: row.shippingAddress as unknown as ShippingAddressModel,
    complianceResult: row.complianceResult as unknown as ComplianceCheckResultModel,
    shipment,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export interface CreateOrderRecordInput {
  buyerId: string;
  sellerId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  shippingCost: number;
  totalAmount: number;
  currency: string;
  status: OrderModel["status"];
  isInternational: boolean;
  shippingAddress: ShippingAddressModel;
  complianceResult: ComplianceCheckResultModel;
}

export class OrderRepository {
  async findMany(
    query: OrderListQueryModel,
    scope?: { buyerId?: string; sellerId?: string }
  ): Promise<{ items: OrderModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);

    const where: Prisma.OrderWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(scope?.buyerId ? { buyerId: scope.buyerId } : {}),
      ...(scope?.sellerId ? { sellerId: scope.sellerId } : {}),
    };

    const [rows, total] = await Promise.all([
      prisma.order.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" }, ...withShipment }),
      prisma.order.count({ where }),
    ]);

    return { items: rows.map(toModel), total };
  }

  async findById(id: string): Promise<OrderModel | null> {
    const row = await prisma.order.findUnique({ where: { id }, ...withShipment });
    return row ? toModel(row) : null;
  }

  async create(data: CreateOrderRecordInput): Promise<OrderModel> {
    const row = await prisma.order.create({
      data: {
        buyerId: data.buyerId,
        sellerId: data.sellerId,
        productId: data.productId,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        shippingCost: data.shippingCost,
        totalAmount: data.totalAmount,
        currency: data.currency,
        status: data.status,
        isInternational: data.isInternational,
        shippingAddress: data.shippingAddress as unknown as Prisma.InputJsonValue,
        complianceResult: data.complianceResult as unknown as Prisma.InputJsonValue,
      },
      ...withShipment,
    });
    return toModel(row);
  }

  async markPaid(id: string): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;
    const row = await prisma.order.update({ where: { id }, data: { status: "PAID" }, ...withShipment });
    return toModel(row);
  }

  async markShipped(id: string, trackingNumber: string, carrier: string): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;

    await prisma.shipment.upsert({
      where: { orderId: id },
      create: { orderId: id, carrier, trackingNumber, status: "IN_TRANSIT", shippedAt: new Date() },
      update: { carrier, trackingNumber, status: "IN_TRANSIT", shippedAt: new Date() },
    });

    const row = await prisma.order.update({ where: { id }, data: { status: "SHIPPED" }, ...withShipment });
    return toModel(row);
  }

  async markDelivered(id: string): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;

    await prisma.shipment.updateMany({
      where: { orderId: id },
      data: { status: "DELIVERED", deliveredAt: new Date() },
    });

    const row = await prisma.order.update({ where: { id }, data: { status: "DELIVERED" }, ...withShipment });
    return toModel(row);
  }
}
