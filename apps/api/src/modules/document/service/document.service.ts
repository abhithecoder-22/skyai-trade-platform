import { DocumentRepository } from "../repository/document.repository";
import { DocumentModel } from "../model/document.model";

export class DocumentService {
  constructor(private readonly documentRepository: DocumentRepository) {}

  async listByOrder(orderId: string): Promise<DocumentModel[]> {
    return this.documentRepository.findByOrderId(orderId);
  }

  async generateInvoice(orderId: string): Promise<DocumentModel> {
    const fileUrl = `https://storage.skyai.com/documents/${orderId}/invoice.pdf`;
    return this.documentRepository.create(orderId, "INVOICE", fileUrl);
  }

  async generatePackingList(orderId: string): Promise<DocumentModel> {
    const fileUrl = `https://storage.skyai.com/documents/${orderId}/packing-list.pdf`;
    return this.documentRepository.create(orderId, "PACKING_LIST", fileUrl);
  }
}
