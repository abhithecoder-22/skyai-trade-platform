export type DocumentTypeModel = "INVOICE" | "PACKING_LIST" | "CERTIFICATE_OF_ORIGIN";

export interface DocumentModel {
  id: string;
  orderId: string;
  type: DocumentTypeModel;
  fileUrl: string;
  generatedAt: string;
}

export interface GenerateDocumentInputModel {
  orderId: string;
  type: DocumentTypeModel;
}
