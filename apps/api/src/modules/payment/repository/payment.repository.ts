import { PaymentModel } from "../model/payment.model";

export class PaymentRepository {
  async findByOrderId(orderId: string): Promise<PaymentModel | null> {
    void orderId;
    return null;
  }

  async create(data: Omit<PaymentModel, "id" | "createdAt">): Promise<PaymentModel> {
    return {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    };
  }

  async updateStatus(orderId: string, status: PaymentModel["status"]): Promise<PaymentModel | null> {
    const payment = await this.findByOrderId(orderId);
    if (!payment) return null;
    return { ...payment, status, paidAt: status === "COMPLETED" ? new Date().toISOString() : payment.paidAt };
  }
}
