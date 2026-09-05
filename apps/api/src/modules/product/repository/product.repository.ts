import { Prisma } from "@prisma/client";
import { prisma } from "@skyai/database";
import { PaginationUtil } from "../../../core/utils";
import {
  CreateProductInputModel,
  ProductListQueryModel,
  ProductModel,
  UpdateProductInputModel,
} from "../model/product.model";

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
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class ProductRepository {
  async findMany(query: ProductListQueryModel): Promise<{ items: ProductModel[]; total: number }> {
    const { limit, skip } = PaginationUtil.parse(query);

    const where: Prisma.ProductWhereInput = {
      status: "ACTIVE",
      ...(query.category ? { category: query.category } : {}),
      ...(query.country ? { originCountry: query.country } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              { description: { contains: query.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [rows, total] = await Promise.all([
      prisma.product.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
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
