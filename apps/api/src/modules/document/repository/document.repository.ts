import { prisma } from "@skyai/database";
import { DocumentModel, DocumentTypeModel } from "../model/document.model";

type DocumentRow = Awaited<ReturnType<typeof prisma.document.findFirstOrThrow>>;

function toModel(row: DocumentRow): DocumentModel {
  return {
    id: row.id,
    orderId: row.orderId,
    type: row.type,
    fileUrl: row.fileUrl,
    generatedAt: row.generatedAt.toISOString(),
  };
}

export class DocumentRepository {
  async findByOrderId(orderId: string): Promise<DocumentModel[]> {
    const rows = await prisma.document.findMany({ where: { orderId }, orderBy: { generatedAt: "desc" } });
    return rows.map(toModel);
  }

  async findById(id: string): Promise<DocumentModel | null> {
    const row = await prisma.document.findUnique({ where: { id } });
    return row ? toModel(row) : null;
  }

  async findByOrderIdAndType(orderId: string, type: DocumentTypeModel): Promise<DocumentModel | null> {
    const row = await prisma.document.findFirst({ where: { orderId, type } });
    return row ? toModel(row) : null;
  }

  async create(orderId: string, type: DocumentTypeModel, fileUrl: string): Promise<DocumentModel> {
    const row = await prisma.document.create({ data: { orderId, type, fileUrl } });
    return toModel(row);
  }
}
