import { SellerProductDetailContent } from "@/components/dashboard/seller";

export default function SellerProductDetailPage({ params }: { params: { id: string } }) {
  return <SellerProductDetailContent productId={params.id} />;
}
