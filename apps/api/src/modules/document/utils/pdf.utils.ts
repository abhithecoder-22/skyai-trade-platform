import PDFDocument from "pdfkit";
import { OrderModel } from "../../order/model/order.model";

export interface DocumentPdfData {
  order: OrderModel;
  productTitle: string;
  productOriginCountry: string;
  productHsCode?: string;
  buyerName: string;
  buyerEmail: string;
  sellerName: string;
  sellerEmail: string;
}

function renderToBuffer(render: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    render(doc);
    doc.end();
  });
}

function header(doc: PDFKit.PDFDocument, title: string, order: OrderModel) {
  doc.fontSize(20).text("SKYAI", { continued: true }).fontSize(11).text(`   ${title}`);
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor("#555")
    .text(`Order ID: ${order.id}`)
    .text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`)
    .text(`Order type: ${order.isInternational ? "International" : "Domestic"}`)
    .fillColor("#000");
  doc.moveDown();
}

export class PdfUtils {
  static generateInvoice(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      header(doc, "Commercial Invoice", data.order);

      doc.fontSize(12).text("Seller", { underline: true });
      doc.fontSize(10).text(data.sellerName).text(data.sellerEmail);
      doc.moveDown();

      doc.fontSize(12).text("Buyer", { underline: true });
      doc.fontSize(10)
        .text(data.buyerName)
        .text(data.buyerEmail)
        .text(data.order.shippingAddress.street)
        .text(`${data.order.shippingAddress.city}, ${data.order.shippingAddress.country} ${data.order.shippingAddress.postalCode}`);
      doc.moveDown();

      doc.fontSize(12).text("Items", { underline: true });
      doc.fontSize(10).text(`${data.productTitle}  x${data.order.quantity}  @ ${data.order.unitPrice} ${data.order.currency}`);
      doc.moveDown(0.5);
      doc.text(`Shipping: ${data.order.shippingCost} ${data.order.currency}`);
      doc.fontSize(12).text(`Total: ${data.order.totalAmount} ${data.order.currency}`, { align: "right" });
      doc.moveDown();

      if (data.order.complianceResult.warnings.length > 0) {
        doc.fontSize(10).fillColor("#a15c00").text("Compliance notes:", { underline: true });
        data.order.complianceResult.warnings.forEach((w) => doc.text(`• ${w}`));
        doc.fillColor("#000");
      }
    });
  }

  static generatePackingList(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      header(doc, "Packing List", data.order);

      doc.fontSize(12).text("Ship to", { underline: true });
      doc.fontSize(10)
        .text(data.order.shippingAddress.fullName)
        .text(data.order.shippingAddress.street)
        .text(`${data.order.shippingAddress.city}, ${data.order.shippingAddress.country} ${data.order.shippingAddress.postalCode}`);
      doc.moveDown();

      doc.fontSize(12).text("Contents", { underline: true });
      doc.fontSize(10).text(`${data.productTitle}  — quantity: ${data.order.quantity}`);
      doc.moveDown();

      doc.fontSize(10).fillColor("#555").text("This packing list accompanies the shipment for the above order.").fillColor("#000");
    });
  }

  static generateCertificateOfOrigin(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      header(doc, "Certificate of Origin", data.order);

      doc.fontSize(12).text("Exporter (Seller)", { underline: true });
      doc.fontSize(10).text(data.sellerName).text(data.sellerEmail);
      doc.moveDown();

      doc.fontSize(12).text("Consignee (Buyer)", { underline: true });
      doc.fontSize(10)
        .text(data.buyerName)
        .text(data.order.shippingAddress.street)
        .text(`${data.order.shippingAddress.city}, ${data.order.shippingAddress.country} ${data.order.shippingAddress.postalCode}`);
      doc.moveDown();

      doc.fontSize(12).text("Goods", { underline: true });
      doc.fontSize(10)
        .text(`Description: ${data.productTitle}`)
        .text(`Quantity: ${data.order.quantity}`)
        .text(`HS code: ${data.productHsCode ?? "Not on file"}`)
        .text(`Country of origin: ${data.productOriginCountry}`)
        .text(`Country of destination: ${data.order.shippingAddress.country}`);
      doc.moveDown();

      doc.fontSize(10).fillColor("#555").text(
        "The undersigned certifies that the goods described above originate in the country shown, in accordance with the criteria specified for those goods under the applicable trade rules."
      ).fillColor("#000");
      doc.moveDown(2);
      doc.text("Signature: ____________________________");
    });
  }
}
