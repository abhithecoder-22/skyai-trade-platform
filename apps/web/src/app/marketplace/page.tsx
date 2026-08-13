import { Header, Footer } from "@/components/layout";
import { MarketplacePageContent } from "@/components/marketplace/browse";

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <MarketplacePageContent />
      <Footer />
    </div>
  );
}
