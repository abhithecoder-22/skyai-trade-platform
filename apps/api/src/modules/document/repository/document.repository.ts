import { DocumentModel, DocumentTypeModel } from "../model/document.model";

export class DocumentRepository {
  async findByOrderId(orderId: string): Promise<DocumentModel[]> {
    void orderId;
    return [];
  }

  async create(orderId: string, type: DocumentTypeModel, fileUrl: string): Promise<DocumentModel> {
    return {
      id: crypto.randomUUID(),
      orderId,
      type,
      fileUrl,
      generatedAt: new Date().toISOString(),
    };
  }
}
