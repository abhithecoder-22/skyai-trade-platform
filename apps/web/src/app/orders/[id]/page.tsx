import { OrderDetailContent } from "@/components/orders/OrderDetailContent";

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  return <OrderDetailContent orderId={params.id} />;
}
