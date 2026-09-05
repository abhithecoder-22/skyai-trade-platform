import { prisma } from "@skyai/database";
import { PaymentModel } from "../model/payment.model";

type PaymentRow = Awaited<ReturnType<typeof prisma.payment.findFirstOrThrow>>;

function toModel(row: PaymentRow): PaymentModel {
  return {
    id: row.id,
    orderId: row.orderId,
    razorpayOrderId: row.razorpayOrderId ?? undefined,
    razorpayPaymentId: row.razorpayPaymentId ?? undefined,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status,
    paidAt: row.paidAt ? row.paidAt.toISOString() : undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export class PaymentRepository {
  async findByOrderId(orderId: string): Promise<PaymentModel | null> {
    const row = await prisma.payment.findUnique({ where: { orderId } });
    return row ? toModel(row) : null;
  }

  async findByRazorpayOrderId(razorpayOrderId: string): Promise<PaymentModel | null> {
    const row = await prisma.payment.findFirst({ where: { razorpayOrderId } });
    return row ? toModel(row) : null;
  }

  async create(data: {
    orderId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
  }): Promise<PaymentModel> {
    const row = await prisma.payment.create({
      data: {
        orderId: data.orderId,
        razorpayOrderId: data.razorpayOrderId,
        amount: data.amount,
        currency: data.currency,
        status: "PENDING",
      },
    });
    return toModel(row);
  }

  async markCompleted(razorpayOrderId: string, razorpayPaymentId: string): Promise<PaymentModel | null> {
    const existing = await prisma.payment.findFirst({ where: { razorpayOrderId } });
    if (!existing) return null;
    const row = await prisma.payment.update({
      where: { id: existing.id },
      data: { status: "COMPLETED", razorpayPaymentId, paidAt: new Date() },
    });
    return toModel(row);
  }

  async markFailed(razorpayOrderId: string): Promise<PaymentModel | null> {
    const existing = await prisma.payment.findFirst({ where: { razorpayOrderId } });
    if (!existing) return null;
    const row = await prisma.payment.update({ where: { id: existing.id }, data: { status: "FAILED" } });
    return toModel(row);
  }
}
