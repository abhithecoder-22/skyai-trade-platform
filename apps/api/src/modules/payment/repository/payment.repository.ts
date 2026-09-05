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

  /** One Razorpay order can cover multiple SKYAI orders (batch/cart checkout —
   *  several Payment rows sharing the same razorpayOrderId), so this returns
   *  every order that was just marked paid, not just one. */
  async markCompleted(razorpayOrderId: string, razorpayPaymentId: string): Promise<string[]> {
    const pending = await prisma.payment.findMany({ where: { razorpayOrderId, status: "PENDING" } });
    if (pending.length === 0) return [];
    await prisma.payment.updateMany({
      where: { razorpayOrderId, status: "PENDING" },
      data: { status: "COMPLETED", razorpayPaymentId, paidAt: new Date() },
    });
    return pending.map((p) => p.orderId);
  }

  async markFailed(razorpayOrderId: string): Promise<string[]> {
    const pending = await prisma.payment.findMany({ where: { razorpayOrderId, status: "PENDING" } });
    if (pending.length === 0) return [];
    await prisma.payment.updateMany({ where: { razorpayOrderId, status: "PENDING" }, data: { status: "FAILED" } });
    return pending.map((p) => p.orderId);
  }
}
