import { DocumentRepository } from "../repository/document.repository";
import { DocumentModel } from "../model/document.model";
import { OrderRepository } from "../../order/repository/order.repository";
import { ProductRepository } from "../../product/repository/product.repository";
import { AuthRepository } from "../../auth/repository/auth.repository";
import { PdfUtils, DocumentPdfData } from "../utils/pdf.utils";
import { S3Utils } from "../utils/s3.utils";
import { AppError } from "../../../middleware/error-handler";

export class DocumentService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly authRepository: AuthRepository
  ) {}

  async listByOrder(orderId: string): Promise<DocumentModel[]> {
    return this.documentRepository.findByOrderId(orderId);
  }

  async getDownloadUrl(documentId: string): Promise<{ url: string }> {
    const document = await this.documentRepository.findById(documentId);
    if (!document) throw new AppError("NOT_FOUND", `Document with id '${documentId}' not found`, 404);
    const url = await S3Utils.getSignedDownloadUrl(document.fileUrl);
    return { url };
  }

  private async buildPdfData(orderId: string): Promise<DocumentPdfData> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError("NOT_FOUND", `Order with id '${orderId}' not found`, 404);

    const [product, buyer, seller] = await Promise.all([
      this.productRepository.findById(order.productId),
      this.authRepository.findById(order.buyerId),
      this.authRepository.findById(order.sellerId),
    ]);

    return {
      order,
      productTitle: product?.title ?? "Unknown product",
      productOriginCountry: product?.originCountry ?? "Unknown",
      productHsCode: product?.hsCode,
      buyerName: buyer?.fullName ?? "Unknown buyer",
      buyerEmail: buyer?.email ?? "",
      sellerName: seller?.fullName ?? "Unknown seller",
      sellerEmail: seller?.email ?? "",
    };
  }

  async generateInvoice(orderId: string): Promise<DocumentModel> {
    const existing = await this.documentRepository.findByOrderIdAndType(orderId, "INVOICE");
    if (existing) return existing;

    const data = await this.buildPdfData(orderId);
    const pdf = await PdfUtils.generateInvoice(data);
    const key = `documents/${orderId}/invoice.pdf`;
    await S3Utils.uploadPrivate(key, pdf, "application/pdf");
    return this.documentRepository.create(orderId, "INVOICE", key);
  }

  async generatePackingList(orderId: string): Promise<DocumentModel> {
    const existing = await this.documentRepository.findByOrderIdAndType(orderId, "PACKING_LIST");
    if (existing) return existing;

    const data = await this.buildPdfData(orderId);
    const pdf = await PdfUtils.generatePackingList(data);
    const key = `documents/${orderId}/packing-list.pdf`;
    await S3Utils.uploadPrivate(key, pdf, "application/pdf");
    return this.documentRepository.create(orderId, "PACKING_LIST", key);
  }

  async generateCertificateOfOrigin(orderId: string): Promise<DocumentModel> {
    const existing = await this.documentRepository.findByOrderIdAndType(orderId, "CERTIFICATE_OF_ORIGIN");
    if (existing) return existing;

    const data = await this.buildPdfData(orderId);
    const pdf = await PdfUtils.generateCertificateOfOrigin(data);
    const key = `documents/${orderId}/certificate-of-origin.pdf`;
    await S3Utils.uploadPrivate(key, pdf, "application/pdf");
    return this.documentRepository.create(orderId, "CERTIFICATE_OF_ORIGIN", key);
  }

  /** Generates trade documents for a freshly-paid order. Failures are logged, not thrown —
   *  document generation should never block the payment webhook from succeeding. Certificate
   *  of origin is only meaningful for cross-border shipments, so it's skipped for domestic orders. */
  async generateForPaidOrder(orderId: string): Promise<void> {
    try {
      await this.generateInvoice(orderId);
      await this.generatePackingList(orderId);

      const order = await this.orderRepository.findById(orderId);
      if (order?.isInternational) {
        await this.generateCertificateOfOrigin(orderId);
      }
    } catch (err) {
      console.error(`[document] Failed to generate documents for order ${orderId}:`, err);
    }
  }
}
