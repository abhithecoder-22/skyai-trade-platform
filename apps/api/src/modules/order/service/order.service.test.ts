import { describe, it, expect, vi, beforeEach } from "vitest";
import { OrderService } from "./order.service";
import { OrderRepository } from "../repository/order.repository";
import { ProductRepository } from "../../product/repository/product.repository";
import { ComplianceService } from "../../compliance/service/compliance.service";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { AppError } from "../../../middleware/error-handler";
import { ProductModel } from "../../product/model/product.model";
import { OrderModel, OrderPartyModel, OrderProductSummaryModel, ShipmentStatusModel } from "../model/order.model";

// Shared enrichment fields every OrderModel fixture now needs — added
// alongside product/buyer/seller info on the order detail page.
const FIXTURE_PRODUCT: OrderProductSummaryModel = { id: "product-1", title: "Coffee Beans", category: "Food" };
const FIXTURE_BUYER: OrderPartyModel = { id: "buyer-1", fullName: "Buyer One", email: "buyer@test.com" };
const FIXTURE_SELLER: OrderPartyModel = { id: "seller-1", fullName: "Seller One", email: "seller@test.com" };

const BASE_PRODUCT: ProductModel = {
  id: "product-1",
  sellerId: "seller-1",
  title: "Coffee Beans",
  description: "desc",
  price: 50,
  currency: "USD",
  category: "Food",
  originCountry: "US",
  hsCode: "0901.11",
  images: [],
  imageUrls: [],
  status: "ACTIVE",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function makeServices(opts: {
  product?: Partial<ProductModel> | null;
  complianceAllowed?: boolean;
  restrictedReason?: string | null;
}) {
  const product = opts.product === null ? null : { ...BASE_PRODUCT, ...opts.product };

  const orderRepository = {
    create: vi
      .fn()
      .mockImplementation(
        async (data) =>
          ({ ...data, id: "order-1", product: FIXTURE_PRODUCT, buyer: FIXTURE_BUYER, seller: FIXTURE_SELLER }) as OrderModel
      ),
    findById: vi.fn(),
    markPaid: vi.fn(),
    markShipped: vi.fn(),
    markDelivered: vi.fn(),
    advanceShipment: vi.fn(),
    reviewCompliance: vi.fn(),
    findMany: vi.fn(),
  } as unknown as OrderRepository;

  const productRepository = {
    findById: vi.fn().mockResolvedValue(product),
  } as unknown as ProductRepository;

  const complianceService = {
    check: vi.fn().mockResolvedValue({
      allowed: opts.complianceAllowed ?? true,
      warnings: [],
      requiresLicense: false,
      restrictedReason: opts.restrictedReason ?? null,
    }),
  } as unknown as ComplianceService;

  // Notifying the seller is fire-and-forget from OrderService.create(), so
  // resolving null here (seller "not found") just makes it a no-op.
  const authRepository = {
    findById: vi.fn().mockResolvedValue(null),
  } as unknown as AuthRepository;

  return { orderRepository, productRepository, complianceService, authRepository };
}

const VALID_INPUT = {
  productId: "product-1",
  quantity: 2,
  shippingAddress: {
    fullName: "Buyer",
    street: "1 Main St",
    city: "NYC",
    postalCode: "10001",
    country: "US",
  },
};

describe("OrderService.create", () => {
  it("throws NOT_FOUND when the product doesn't exist", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({ product: null });
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await expect(service.create("buyer-1", VALID_INPUT)).rejects.toMatchObject({
      code: "NOT_FOUND",
    } satisfies Partial<AppError>);
  });

  it("rejects buying an inactive product", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({
      product: { status: "INACTIVE" },
    });
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await expect(service.create("buyer-1", VALID_INPUT)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("rejects a seller buying their own product", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({});
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await expect(service.create("seller-1", VALID_INPUT)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("marks the order domestic when destination matches product origin, and prices it accordingly", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({});
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await service.create("buyer-1", VALID_INPUT); // destination US, origin US

    expect(orderRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ isInternational: false, shippingCost: 10, status: "PENDING" })
    );
  });

  it("marks the order international when destination differs from product origin, and prices it higher", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({});
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await service.create("buyer-1", {
      ...VALID_INPUT,
      shippingAddress: { ...VALID_INPUT.shippingAddress, country: "DE" },
    });

    expect(orderRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ isInternational: true, shippingCost: 45 })
    );
  });

  it("computes totalAmount as unitPrice*quantity + shippingCost", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({});
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await service.create("buyer-1", { ...VALID_INPUT, quantity: 3 });

    // price 50 * qty 3 + domestic shipping 10 = 160
    expect(orderRepository.create).toHaveBeenCalledWith(expect.objectContaining({ totalAmount: 160 }));
  });

  it("puts the order on COMPLIANCE_HOLD when the compliance check blocks it — this is the core Order Compliance requirement", async () => {
    const { orderRepository, productRepository, complianceService, authRepository } = makeServices({
      complianceAllowed: false,
      restrictedReason: "Comprehensive trade sanctions",
    });
    const service = new OrderService(orderRepository, productRepository, complianceService, authRepository);

    await service.create("buyer-1", { ...VALID_INPUT, shippingAddress: { ...VALID_INPUT.shippingAddress, country: "KP" } });

    expect(complianceService.check).toHaveBeenCalledWith({
      hsCode: "0901.11",
      originCountry: "US",
      destinationCountry: "KP",
    });
    expect(orderRepository.create).toHaveBeenCalledWith(expect.objectContaining({ status: "COMPLIANCE_HOLD" }));
  });
});

describe("OrderService.ship", () => {
  let orderRepository: OrderRepository;
  let productRepository: ProductRepository;
  let complianceService: ComplianceService;
  let authRepository: AuthRepository;
  let service: OrderService;

  beforeEach(() => {
    ({ orderRepository, productRepository, complianceService, authRepository } = makeServices({}));
    service = new OrderService(orderRepository, productRepository, complianceService, authRepository);
  });

  function orderFixture(overrides: Partial<OrderModel>): OrderModel {
    return {
      id: "order-1",
      buyerId: "buyer-1",
      sellerId: "seller-1",
      productId: "product-1",
      quantity: 1,
      unitPrice: 50,
      shippingCost: 10,
      totalAmount: 60,
      currency: "USD",
      status: "PAID",
      isInternational: false,
      shippingAddress: VALID_INPUT.shippingAddress,
      complianceResult: { allowed: true, warnings: [], requiresLicense: false, restrictedReason: null },
      product: FIXTURE_PRODUCT,
      buyer: FIXTURE_BUYER,
      seller: FIXTURE_SELLER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides,
    };
  }

  it("refuses to ship an order that's on compliance hold — fulfillment must not proceed", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(
      orderFixture({
        status: "COMPLIANCE_HOLD",
        complianceResult: { allowed: false, warnings: [], requiresLicense: false, restrictedReason: "sanctioned" },
      })
    );

    await expect(service.ship("order-1", { trackingNumber: "T1", carrier: "DHL" })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(orderRepository.markShipped).not.toHaveBeenCalled();
  });

  it("refuses to ship an order that hasn't been paid yet", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(orderFixture({ status: "PENDING" }));

    await expect(service.ship("order-1", { trackingNumber: "T1", carrier: "DHL" })).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(orderRepository.markShipped).not.toHaveBeenCalled();
  });

  it("ships a paid, compliant order successfully", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(orderFixture({ status: "PAID" }));
    orderRepository.markShipped = vi.fn().mockResolvedValue(orderFixture({ status: "SHIPPED" }));

    const result = await service.ship("order-1", { trackingNumber: "T1", carrier: "DHL" });

    expect(result.status).toBe("SHIPPED");
    expect(orderRepository.markShipped).toHaveBeenCalledWith("order-1", "T1", "DHL");
  });
});

describe("OrderService.markDelivered", () => {
  let orderRepository: OrderRepository;
  let productRepository: ProductRepository;
  let complianceService: ComplianceService;
  let authRepository: AuthRepository;
  let service: OrderService;

  beforeEach(() => {
    ({ orderRepository, productRepository, complianceService, authRepository } = makeServices({}));
    service = new OrderService(orderRepository, productRepository, complianceService, authRepository);
  });

  function shippedOrderFixture(overrides: Partial<OrderModel>): OrderModel {
    return {
      id: "order-1",
      buyerId: "buyer-1",
      sellerId: "seller-1",
      productId: "product-1",
      quantity: 1,
      unitPrice: 50,
      shippingCost: 10,
      totalAmount: 60,
      currency: "USD",
      status: "SHIPPED",
      isInternational: false,
      shippingAddress: VALID_INPUT.shippingAddress,
      complianceResult: { allowed: true, warnings: [], requiresLicense: false, restrictedReason: null },
      product: FIXTURE_PRODUCT,
      buyer: FIXTURE_BUYER,
      seller: FIXTURE_SELLER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides,
    };
  }

  it("refuses to let anyone but the buyer confirm delivery", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderFixture({}));

    await expect(service.markDelivered("order-1", "someone-else")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(orderRepository.markDelivered).not.toHaveBeenCalled();
  });

  it("refuses to mark an order delivered before it's shipped", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderFixture({ status: "PAID" }));

    await expect(service.markDelivered("order-1", "buyer-1")).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(orderRepository.markDelivered).not.toHaveBeenCalled();
  });

  it("lets the buyer confirm delivery of their own shipped order", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderFixture({}));
    orderRepository.markDelivered = vi.fn().mockResolvedValue(shippedOrderFixture({ status: "DELIVERED" }));

    const result = await service.markDelivered("order-1", "buyer-1");

    expect(result.status).toBe("DELIVERED");
    expect(orderRepository.markDelivered).toHaveBeenCalledWith("order-1");
  });
});

describe("OrderService.advanceShipment", () => {
  let orderRepository: OrderRepository;
  let productRepository: ProductRepository;
  let complianceService: ComplianceService;
  let authRepository: AuthRepository;
  let service: OrderService;

  beforeEach(() => {
    ({ orderRepository, productRepository, complianceService, authRepository } = makeServices({}));
    service = new OrderService(orderRepository, productRepository, complianceService, authRepository);
  });

  function shippedOrderWithShipment(shipmentStatus: ShipmentStatusModel): OrderModel {
    return {
      id: "order-1",
      buyerId: "buyer-1",
      sellerId: "seller-1",
      productId: "product-1",
      quantity: 1,
      unitPrice: 50,
      shippingCost: 10,
      totalAmount: 60,
      currency: "USD",
      status: "SHIPPED",
      isInternational: false,
      shippingAddress: VALID_INPUT.shippingAddress,
      complianceResult: { allowed: true, warnings: [], requiresLicense: false, restrictedReason: null },
      shipment: {
        carrier: "DHL",
        trackingNumber: "T1",
        status: shipmentStatus,
        currentLocation: "Seller facility",
        estimatedDelivery: null,
        shippedAt: new Date().toISOString(),
        deliveredAt: null,
        events: [],
      },
      product: FIXTURE_PRODUCT,
      buyer: FIXTURE_BUYER,
      seller: FIXTURE_SELLER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  it("refuses to advance an order with no shipment yet", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue({ ...shippedOrderWithShipment("LABEL_CREATED"), shipment: undefined });

    await expect(
      service.advanceShipment("order-1", { status: "PICKED_UP", location: "Depot" }, "admin-1")
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("refuses to move the pipeline backward", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderWithShipment("IN_TRANSIT"));

    await expect(
      service.advanceShipment("order-1", { status: "PICKED_UP", location: "Depot" }, "admin-1")
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(orderRepository.advanceShipment).not.toHaveBeenCalled();
  });

  it("advances the shipment forward through the pipeline", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderWithShipment("LABEL_CREATED"));
    orderRepository.advanceShipment = vi.fn().mockResolvedValue(shippedOrderWithShipment("PICKED_UP"));

    const result = await service.advanceShipment("order-1", { status: "PICKED_UP", location: "Depot" }, "admin-1");

    expect(result.shipment?.status).toBe("PICKED_UP");
    expect(orderRepository.advanceShipment).toHaveBeenCalledWith(
      "order-1",
      { status: "PICKED_UP", location: "Depot" },
      "admin-1"
    );
  });

  it("always allows flagging an EXCEPTION regardless of current stage", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(shippedOrderWithShipment("CUSTOMS"));
    orderRepository.advanceShipment = vi.fn().mockResolvedValue(shippedOrderWithShipment("EXCEPTION"));

    const result = await service.advanceShipment(
      "order-1",
      { status: "EXCEPTION", location: "Customs", note: "Held for inspection" },
      "admin-1"
    );

    expect(result.shipment?.status).toBe("EXCEPTION");
  });
});

describe("OrderService.reviewCompliance", () => {
  let orderRepository: OrderRepository;
  let productRepository: ProductRepository;
  let complianceService: ComplianceService;
  let authRepository: AuthRepository;
  let service: OrderService;

  beforeEach(() => {
    ({ orderRepository, productRepository, complianceService, authRepository } = makeServices({}));
    service = new OrderService(orderRepository, productRepository, complianceService, authRepository);
  });

  function heldOrderFixture(overrides: Partial<OrderModel>): OrderModel {
    return {
      id: "order-1",
      buyerId: "buyer-1",
      sellerId: "seller-1",
      productId: "product-1",
      quantity: 1,
      unitPrice: 50,
      shippingCost: 45,
      totalAmount: 95,
      currency: "USD",
      status: "COMPLIANCE_HOLD",
      isInternational: true,
      shippingAddress: VALID_INPUT.shippingAddress,
      complianceResult: { allowed: false, warnings: [], requiresLicense: false, restrictedReason: "sanctioned" },
      product: FIXTURE_PRODUCT,
      buyer: FIXTURE_BUYER,
      seller: FIXTURE_SELLER,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides,
    };
  }

  it("refuses to review an order that isn't on COMPLIANCE_HOLD — this is the exact dead end being closed", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(heldOrderFixture({ status: "PENDING" }));

    await expect(
      service.reviewCompliance("order-1", { decision: "APPROVED" }, "admin-1")
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(orderRepository.reviewCompliance).not.toHaveBeenCalled();
  });

  it("approves a held order, releasing it back to PENDING", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(heldOrderFixture({}));
    orderRepository.reviewCompliance = vi.fn().mockResolvedValue(
      heldOrderFixture({
        status: "PENDING",
        complianceResult: { allowed: true, warnings: [], requiresLicense: false, restrictedReason: null },
        complianceReview: { decision: "APPROVED", reviewedById: "admin-1", reviewedAt: new Date().toISOString() },
      })
    );

    const result = await service.reviewCompliance("order-1", { decision: "APPROVED", note: "License confirmed" }, "admin-1");

    expect(result.status).toBe("PENDING");
    expect(result.complianceReview?.decision).toBe("APPROVED");
    expect(orderRepository.reviewCompliance).toHaveBeenCalledWith(
      "order-1",
      { decision: "APPROVED", note: "License confirmed" },
      "admin-1"
    );
  });

  it("rejects a held order, cancelling it", async () => {
    orderRepository.findById = vi.fn().mockResolvedValue(heldOrderFixture({}));
    orderRepository.reviewCompliance = vi.fn().mockResolvedValue(
      heldOrderFixture({
        status: "CANCELLED",
        complianceReview: { decision: "REJECTED", reviewedById: "admin-1", reviewedAt: new Date().toISOString() },
      })
    );

    const result = await service.reviewCompliance("order-1", { decision: "REJECTED" }, "admin-1");

    expect(result.status).toBe("CANCELLED");
    expect(result.complianceReview?.decision).toBe("REJECTED");
  });
});
