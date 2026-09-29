import { describe, it, expect, vi } from "vitest";
import { ProductService } from "./product.service";
import { ProductRepository } from "../repository/product.repository";
import { ProductModel } from "../model/product.model";

const PRODUCT: ProductModel = {
  id: "product-1",
  sellerId: "seller-1",
  title: "Coffee",
  description: "desc",
  price: 10,
  currency: "USD",
  category: "Food",
  originCountry: "US",
  images: [],
  imageUrls: [],
  status: "ACTIVE",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function makeRepo(overrides: Partial<ProductRepository> = {}): ProductRepository {
  return {
    findById: vi.fn().mockResolvedValue(PRODUCT),
    update: vi.fn().mockResolvedValue(PRODUCT),
    deactivate: vi.fn().mockResolvedValue(true),
    ...overrides,
  } as unknown as ProductRepository;
}

describe("ProductService ownership enforcement", () => {
  it("blocks a different seller from updating the product", async () => {
    const repo = makeRepo();
    const service = new ProductService(repo);

    await expect(service.update("product-1", "some-other-seller", { title: "Hijacked" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it("blocks a different seller from removing the product", async () => {
    const repo = makeRepo();
    const service = new ProductService(repo);

    await expect(service.remove("product-1", "some-other-seller")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(repo.deactivate).not.toHaveBeenCalled();
  });

  it("allows the owning seller to update the product", async () => {
    const repo = makeRepo();
    const service = new ProductService(repo);

    await service.update("product-1", "seller-1", { title: "New title" });
    expect(repo.update).toHaveBeenCalledWith("product-1", { title: "New title" });
  });

  it("allows the owning seller to remove the product", async () => {
    const repo = makeRepo();
    const service = new ProductService(repo);

    await service.remove("product-1", "seller-1");
    expect(repo.deactivate).toHaveBeenCalledWith("product-1");
  });

  it("404s when the product doesn't exist at all", async () => {
    const repo = makeRepo({ findById: vi.fn().mockResolvedValue(null) });
    const service = new ProductService(repo);

    await expect(service.update("missing", "seller-1", {})).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
