import type { ApiSuccessResponse } from "../shared/api.model";

export type DocumentType = "INVOICE" | "PACKING_LIST" | "CERTIFICATE_OF_ORIGIN";

export interface OrderDocument {
  id: string;
  orderId: string;
  type: DocumentType;
  fileUrl: string;
  generatedAt: string;
}

export type DocumentListResponse = ApiSuccessResponse<OrderDocument[]>;
export type DocumentDownloadResponse = ApiSuccessResponse<{ url: string }>;
