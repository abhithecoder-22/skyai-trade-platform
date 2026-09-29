import { Prisma } from "@prisma/client";
import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import {
  ComplianceCheckResultModel,
} from "../../compliance/model/compliance.model";
import {
  AdvanceShipmentInputModel,
  ComplianceReviewModel,
  OrderListQueryModel,
  OrderModel,
  ReviewComplianceInputModel,
  ShipmentInfoModel,
  ShippingAddressModel,
} from "../model/order.model";

const PARTY_SELECT = { select: { id: true, fullName: true, email: true, companyName: true } } as const;

const withShipment = {
  include: {
    shipment: { include: { events: { orderBy: { createdAt: "asc" as const } } } },
    product: { select: { id: true, title: true, category: true, images: true } },
    buyer: PARTY_SELECT,
    seller: PARTY_SELECT,
  },
} as const;
type OrderRow = Awaited<ReturnType<typeof prisma.order.findFirstOrThrow<typeof withShipment>>>;

function toModel(row: OrderRow): OrderModel {
  const complianceReview: ComplianceReviewModel | undefined =
    row.complianceReviewDecision && row.complianceReviewedById && row.complianceReviewedAt
      ? {
          decision: row.complianceReviewDecision as ComplianceReviewModel["decision"],
          note: row.complianceReviewNote ?? undefined,
          reviewedById: row.complianceReviewedById,
          reviewedAt: row.complianceReviewedAt.toISOString(),
        }
      : undefined;

  const shipment: ShipmentInfoModel | undefined = row.shipment
    ? {
        carrier: row.shipment.carrier,
        trackingNumber: row.shipment.trackingNumber,
        status: row.shipment.status,
        currentLocation: row.shipment.currentLocation,
        estimatedDelivery: row.shipment.estimatedDelivery ? row.shipment.estimatedDelivery.toISOString() : null,
        shippedAt: row.shipment.shippedAt ? row.shipment.shippedAt.toISOString() : null,
        deliveredAt: row.shipment.deliveredAt ? row.shipment.deliveredAt.toISOString() : null,
        events: row.shipment.events.map((e) => ({
          id: e.id,
          status: e.status,
          location: e.location,
          note: e.note ?? undefined,
          createdById: e.createdById ?? undefined,
          createdAt: e.createdAt.toISOString(),
        })),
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
    complianceReview,
    shipment,
    product: {
      id: row.product.id,
      title: row.product.title,
      category: row.product.category,
      // Holds the raw S3 key until OrderService resolves it to a signed URL
      // (same placeholder pattern as ProductRepository/ProductService) —
      // never trust this as a displayable URL directly.
      imageUrl: row.product.images[0],
    },
    buyer: {
      id: row.buyer.id,
      fullName: row.buyer.fullName,
      email: row.buyer.email,
      companyName: row.buyer.companyName ?? undefined,
    },
    seller: {
      id: row.seller.id,
      fullName: row.seller.fullName,
      email: row.seller.email,
      companyName: row.seller.companyName ?? undefined,
    },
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

    const originLabel = "Seller facility";
    const shipment = await prisma.shipment.upsert({
      where: { orderId: id },
      create: {
        orderId: id,
        carrier,
        trackingNumber,
        status: "LABEL_CREATED",
        currentLocation: originLabel,
        shippedAt: new Date(),
      },
      update: { carrier, trackingNumber, status: "LABEL_CREATED", currentLocation: originLabel, shippedAt: new Date() },
    });
    await prisma.shipmentEvent.create({
      data: { shipmentId: shipment.id, status: "LABEL_CREATED", location: originLabel, note: "Shipping label created by seller" },
    });

    const row = await prisma.order.update({ where: { id }, data: { status: "SHIPPED" }, ...withShipment });
    return toModel(row);
  }

  /** Admin-only: advances a shipment's manual logistics pipeline by one
   *  checkpoint, recording it in the audit trail (ShipmentEvent). Does not
   *  itself flip the order to DELIVERED — that stays the buyer's own
   *  confirmation (markDelivered) even once tracking shows delivered. */
  async advanceShipment(
    orderId: string,
    input: AdvanceShipmentInputModel,
    adminUserId: string
  ): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id: orderId }, include: { shipment: true } });
    if (!existing?.shipment) return null;

    await prisma.shipment.update({
      where: { id: existing.shipment.id },
      data: {
        status: input.status,
        currentLocation: input.location,
        ...(input.status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
      },
    });
    await prisma.shipmentEvent.create({
      data: {
        shipmentId: existing.shipment.id,
        status: input.status,
        location: input.location,
        note: input.note,
        createdById: adminUserId,
      },
    });

    const row = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, ...withShipment });
    return toModel(row);
  }

  /** Admin-only: resolves a COMPLIANCE_HOLD — the only way an order can ever
   *  leave that status, since neither the buyer nor seller can act on it.
   *  Approving flips `complianceResult.allowed` too (not just the order
   *  status) so the later ship() guard — which checks both — doesn't still
   *  block fulfillment. */
  async reviewCompliance(
    id: string,
    input: ReviewComplianceInputModel,
    adminUserId: string
  ): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;

    const approved = input.decision === "APPROVED";
    const currentResult = existing.complianceResult as unknown as ComplianceCheckResultModel;
    const updatedResult: ComplianceCheckResultModel = approved
      ? { ...currentResult, allowed: true, restrictedReason: null }
      : currentResult;

    const row = await prisma.order.update({
      where: { id },
      data: {
        status: approved ? "PENDING" : "CANCELLED",
        complianceResult: updatedResult as unknown as Prisma.InputJsonValue,
        complianceReviewDecision: input.decision,
        complianceReviewNote: input.note,
        complianceReviewedById: adminUserId,
        complianceReviewedAt: new Date(),
      },
      ...withShipment,
    });
    return toModel(row);
  }

  async markDelivered(id: string): Promise<OrderModel | null> {
    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) return null;

    const shipment = await prisma.shipment.findUnique({ where: { orderId: id } });
    if (shipment) {
      await prisma.shipment.update({
        where: { orderId: id },
        data: { status: "DELIVERED", deliveredAt: new Date() },
      });
      await prisma.shipmentEvent.create({
        data: {
          shipmentId: shipment.id,
          status: "DELIVERED",
          location: shipment.currentLocation ?? "Destination",
          note: "Delivery confirmed by buyer",
        },
      });
    }

    const row = await prisma.order.update({ where: { id }, data: { status: "DELIVERED" }, ...withShipment });
    return toModel(row);
  }
}
