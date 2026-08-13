import { ProductGrid } from "./ProductGrid";

export function MarketplacePageContent() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Marketplace</h1>
        <p className="mt-2 text-gray-600">Discover products from global sellers</p>
      </div>
      <ProductGrid />
    </div>
  );
}
