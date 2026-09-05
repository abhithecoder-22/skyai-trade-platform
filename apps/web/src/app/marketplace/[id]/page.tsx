import { Header, Footer } from "@/components/layout";
import { ProductDetailContent } from "@/components/marketplace/detail";

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Header solid />
      <ProductDetailContent productId={params.id} />
      <Footer />
    </div>
  );
}
