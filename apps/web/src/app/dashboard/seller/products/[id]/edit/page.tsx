import { SellerProductEditContent } from "@/components/dashboard/seller";

export default function SellerProductEditPage({ params }: { params: { id: string } }) {
  return <SellerProductEditContent productId={params.id} />;
}
