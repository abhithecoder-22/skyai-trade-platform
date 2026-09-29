import { Prisma } from "@prisma/client";
import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import {
  CreateProductInputModel,
  ProductListQueryModel,
  ProductModel,
  ProductSortModel,
  UpdateProductInputModel,
} from "../model/product.model";

const SORT_ORDER_BY: Record<ProductSortModel, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  oldest: { createdAt: "asc" },
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
  title_asc: { title: "asc" },
};

/** Comma-joined multi-select value from the query string (e.g.
 *  "Food & Beverage,Electronics") -> a clean array for a Prisma `in` filter. */
function splitList(value: string | undefined): string[] | undefined {
  if (!value) return undefined;
  const list = value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  return list.length > 0 ? list : undefined;
}

/** Shared marketplace-facing filters (search/category/price/etc.) — used for
 *  the public listing; findBySeller only applies these when a seller
 *  explicitly filters their own listings, not by default. */
function buildFilterWhere(query: ProductListQueryModel): Prisma.ProductWhereInput {
  const categories = splitList(query.category);
  const countries = splitList(query.country);
  const currencies = splitList(query.currency);

  return {
    ...(categories ? { category: { in: categories } } : {}),
    ...(countries ? { originCountry: { in: countries } } : {}),
    ...(currencies ? { currency: { in: currencies } } : {}),
    ...(query.hsCode ? { hsCode: { startsWith: query.hsCode, mode: "insensitive" } } : {}),
    ...(query.hasImages ? { images: { isEmpty: false } } : {}),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined
      ? {
          price: {
            ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
            ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
          },
        }
      : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

type ProductRow = Awaited<ReturnType<typeof prisma.product.findFirstOrThrow>>;

function toModel(row: ProductRow): ProductModel {
  return {
    id: row.id,
    sellerId: row.sellerId,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    currency: row.currency,
    category: row.category,
    originCountry: row.originCountry,
    hsCode: row.hsCode ?? undefined,
    weight: row.weight !== null ? Number(row.weight) : undefined,
    weightUnit: row.weightUnit ?? undefined,
    images: row.images,
    // Resolved by ProductService (needs an async S3 call) — never trust this
    // placeholder as-is.
    imageUrls: [],
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class ProductRepository {
  async findMany(query: ProductListQueryModel): Promise<{ items: ProductModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const where: Prisma.ProductWhereInput = { status: "ACTIVE", ...buildFilterWhere(query) };
    const orderBy = SORT_ORDER_BY[query.sort ?? "newest"];

    const [rows, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take: limit, orderBy }),
      prisma.product.count({ where }),
    ]);

    return { items: rows.map(toModel), total };
  }

  async findBySeller(
    sellerId: string,
    query: ProductListQueryModel
  ): Promise<{ items: ProductModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);
    const where: Prisma.ProductWhereInput = { sellerId };

    const [rows, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.product.count({ where }),
    ]);

    return { items: rows.map(toModel), total };
  }

  async findById(id: string): Promise<ProductModel | null> {
    const row = await prisma.product.findUnique({ where: { id } });
    return row ? toModel(row) : null;
  }

  async create(sellerId: string, data: CreateProductInputModel): Promise<ProductModel> {
    const row = await prisma.product.create({
      data: {
        sellerId,
        title: data.title,
        description: data.description,
        price: data.price,
        currency: data.currency ?? "USD",
        category: data.category,
        originCountry: data.originCountry,
        hsCode: data.hsCode,
        weight: data.weight,
        weightUnit: data.weightUnit,
        images: data.images ?? [],
        status: "ACTIVE",
      },
    });
    return toModel(row);
  }

  async update(id: string, data: UpdateProductInputModel): Promise<ProductModel | null> {
    try {
      const row = await prisma.product.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.price !== undefined ? { price: data.price } : {}),
          ...(data.currency !== undefined ? { currency: data.currency } : {}),
          ...(data.category !== undefined ? { category: data.category } : {}),
          ...(data.originCountry !== undefined ? { originCountry: data.originCountry } : {}),
          ...(data.hsCode !== undefined ? { hsCode: data.hsCode } : {}),
          ...(data.weight !== undefined ? { weight: data.weight } : {}),
          ...(data.weightUnit !== undefined ? { weightUnit: data.weightUnit } : {}),
          ...(data.images !== undefined ? { images: data.images } : {}),
        },
      });
      return toModel(row);
    } catch {
      return null;
    }
  }

  async deactivate(id: string): Promise<boolean> {
    try {
      await prisma.product.update({ where: { id }, data: { status: "INACTIVE" } });
      return true;
    } catch {
      return false;
    }
  }
}
