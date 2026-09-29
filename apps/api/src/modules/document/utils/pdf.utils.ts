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

// Matches the web app's own brand palette (tailwind.config.ts `brand`/slate
// scales) so a downloaded document reads as the same product, not a
// generic report.
const BRAND = "#1a4bff";
const INK = "#0f172a";
const MUTED = "#64748b";
const FAINT = "#94a3b8";
const BORDER = "#e2e8f0";
const SOFT_BG = "#f8fafc";
const WARN_BG = "#fffbeb";
const WARN_TEXT = "#92400e";

const MARGIN = 50;
const PAGE_WIDTH = 612; // US Letter, matching pdfkit's default
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

function renderToBuffer(render: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "LETTER", margin: MARGIN, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    render(doc);
    finalizeFooter(doc);
    doc.end();
  });
}

/** Brand mark: a filled rounded square with a bold "S", matching the web
 *  app's own sidebar logo mark exactly (same brand blue, same glyph). */
function drawLogo(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.roundedRect(x, y, 32, 32, 7).fill(BRAND);
  doc
    .fillColor("#ffffff")
    .font("Helvetica-Bold")
    .fontSize(16)
    .text("S", x, y + 8, { width: 32, align: "center" });
}

function drawHeader(doc: PDFKit.PDFDocument, title: string, order: OrderModel) {
  const top = MARGIN;
  drawLogo(doc, MARGIN, top);

  doc
    .fillColor(INK)
    .font("Helvetica-Bold")
    .fontSize(15)
    .text("SKYAI", MARGIN + 40, top + 2);
  doc
    .fillColor(MUTED)
    .font("Helvetica")
    .fontSize(8)
    .text("Global Trade Platform", MARGIN + 40, top + 20);

  const metaX = MARGIN;
  const metaWidth = CONTENT_WIDTH;
  doc
    .fillColor(INK)
    .font("Helvetica-Bold")
    .fontSize(13)
    .text(title, metaX, top, { width: metaWidth, align: "right" });
  doc
    .fillColor(MUTED)
    .font("Helvetica")
    .fontSize(8)
    .text(`Order #${order.id.slice(0, 8).toUpperCase()}`, metaX, top + 18, { width: metaWidth, align: "right" })
    .text(new Date(order.createdAt).toLocaleDateString(), metaX, top + 30, { width: metaWidth, align: "right" })
    .text(order.isInternational ? "International shipment" : "Domestic shipment", metaX, top + 42, {
      width: metaWidth,
      align: "right",
    });

  const dividerY = top + 62;
  doc.moveTo(MARGIN, dividerY).lineTo(MARGIN + CONTENT_WIDTH, dividerY).lineWidth(1).strokeColor(BORDER).stroke();
  doc.y = dividerY + 20;
}

/** A small brand-colored tick beside an uppercase label — the same visual
 *  language as the section headers on the web order-detail page. */
function sectionTitle(doc: PDFKit.PDFDocument, text: string) {
  const y = doc.y;
  doc.rect(MARGIN, y + 1, 3, 10).fill(BRAND);
  doc
    .fillColor(INK)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text(text.toUpperCase(), MARGIN + 10, y, { characterSpacing: 0.5 });
  doc.y = y + 18;
}

interface CardLine {
  text: string;
  font?: "Helvetica" | "Helvetica-Bold";
  size?: number;
  color?: string;
  gap?: number;
}

/** A bordered info card — mirrors the buyer/seller and shipping-address
 *  cards on the web order-detail page, instead of plain stacked text. */
function card(doc: PDFKit.PDFDocument, x: number, y: number, width: number, lines: CardLine[]): number {
  const padding = 12;
  let cursor = y + padding;
  for (const line of lines) {
    cursor += (line.gap ?? line.size ?? 10) + 2;
  }
  const height = cursor - y - padding + padding;

  doc.roundedRect(x, y, width, height, 6).lineWidth(1).strokeColor(BORDER).stroke();

  let textY = y + padding;
  for (const line of lines) {
    doc
      .fillColor(line.color ?? INK)
      .font(line.font ?? "Helvetica")
      .fontSize(line.size ?? 10)
      .text(line.text, x + padding, textY, { width: width - padding * 2 });
    textY += (line.gap ?? line.size ?? 10) + 2;
  }
  return height;
}

function twoColumnCards(doc: PDFKit.PDFDocument, left: CardLine[], right: CardLine[]) {
  const gap = 16;
  const colWidth = (CONTENT_WIDTH - gap) / 2;
  const y = doc.y;
  const leftHeight = card(doc, MARGIN, y, colWidth, left);
  const rightHeight = card(doc, MARGIN + colWidth + gap, y, colWidth, right);
  doc.y = y + Math.max(leftHeight, rightHeight) + 20;
}

interface TableColumn {
  label: string;
  width: number;
  align?: "left" | "right";
}

/** A bordered, ruled table — replaces the old single line of text per item,
 *  so multi-line descriptions and numeric columns actually line up. */
function table(doc: PDFKit.PDFDocument, columns: TableColumn[], rows: string[][]) {
  const rowHeight = 24;
  const headerHeight = 22;
  let x = MARGIN;
  let y = doc.y;

  doc.rect(MARGIN, y, CONTENT_WIDTH, headerHeight).fill(SOFT_BG);
  x = MARGIN;
  columns.forEach((col) => {
    doc
      .fillColor(MUTED)
      .font("Helvetica-Bold")
      .fontSize(8)
      .text(col.label.toUpperCase(), x + 8, y + 7, { width: col.width - 16, align: col.align ?? "left" });
    x += col.width;
  });
  y += headerHeight;

  rows.forEach((row, i) => {
    if (i % 2 === 1) doc.rect(MARGIN, y, CONTENT_WIDTH, rowHeight).fill("#fcfdff");
    x = MARGIN;
    row.forEach((cell, colIndex) => {
      const col = columns[colIndex];
      doc
        .fillColor(INK)
        .font("Helvetica")
        .fontSize(9.5)
        .text(cell, x + 8, y + 7, { width: col.width - 16, align: col.align ?? "left" });
      x += col.width;
    });
    y += rowHeight;
  });

  doc.moveTo(MARGIN, y).lineTo(MARGIN + CONTENT_WIDTH, y).lineWidth(1).strokeColor(BORDER).stroke();
  doc.y = y + 16;
}

/** Right-aligned cost breakdown box, ending in an emphasized total row —
 *  same shape as the "Order summary" card on the web order-detail page. */
function totalsBox(doc: PDFKit.PDFDocument, rows: { label: string; value: string; emphasize?: boolean }[]) {
  const width = 220;
  const x = MARGIN + CONTENT_WIDTH - width;
  let y = doc.y;

  rows.forEach((row) => {
    if (row.emphasize) {
      doc.moveTo(x, y).lineTo(x + width, y).lineWidth(1).strokeColor(BORDER).stroke();
      y += 8;
    }
    doc
      .fillColor(row.emphasize ? INK : MUTED)
      .font(row.emphasize ? "Helvetica-Bold" : "Helvetica")
      .fontSize(row.emphasize ? 12 : 9.5)
      .text(row.label, x, y, { width: width / 2 })
      .text(row.value, x + width / 2, y, { width: width / 2, align: "right" });
    y += row.emphasize ? 20 : 16;
  });
  doc.y = y + 16;
}

function complianceNotice(doc: PDFKit.PDFDocument, warnings: string[]) {
  if (warnings.length === 0) return;
  const padding = 10;
  const lineHeight = 13;
  const height = padding * 2 + 14 + warnings.length * lineHeight;
  const y = doc.y;

  doc.roundedRect(MARGIN, y, CONTENT_WIDTH, height, 5).fill(WARN_BG);
  doc.fillColor(WARN_TEXT).font("Helvetica-Bold").fontSize(9).text("Compliance notes", MARGIN + padding, y + padding);
  let lineY = y + padding + 14;
  warnings.forEach((w) => {
    doc.fillColor(WARN_TEXT).font("Helvetica").fontSize(9).text(`•  ${w}`, MARGIN + padding, lineY, {
      width: CONTENT_WIDTH - padding * 2,
    });
    lineY += lineHeight;
  });
  doc.y = y + height + 16;
}

function finalizeFooter(doc: PDFKit.PDFDocument) {
  const range = doc.bufferedPageRange();
  const generatedAt = new Date().toLocaleString();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const y = doc.page.height - MARGIN - 20;
    doc.moveTo(MARGIN, y).lineTo(MARGIN + CONTENT_WIDTH, y).lineWidth(1).strokeColor(BORDER).stroke();
    // A single short line each side, forced to one line (lineBreak: false) —
    // a wrapped second line here would push past the bottom margin and
    // silently trigger PDFKit to auto-append a spurious blank page.
    doc
      .fillColor(FAINT)
      .font("Helvetica")
      .fontSize(7.5)
      .text("SKYAI — system-generated document", MARGIN, y + 8, { lineBreak: false })
      .text(`Generated ${generatedAt} · Page ${i - range.start + 1} of ${range.count}`, MARGIN, y + 8, {
        width: CONTENT_WIDTH,
        align: "right",
        lineBreak: false,
      });
  }
}

export class PdfUtils {
  static generateInvoice(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      const { order } = data;
      drawHeader(doc, "Commercial Invoice", order);

      sectionTitle(doc, "Parties");
      twoColumnCards(
        doc,
        [
          { text: "Seller", size: 8, color: MUTED, font: "Helvetica-Bold" },
          { text: data.sellerName, size: 11, font: "Helvetica-Bold" },
          { text: data.sellerEmail, size: 9, color: MUTED },
        ],
        [
          { text: "Bill to (Buyer)", size: 8, color: MUTED, font: "Helvetica-Bold" },
          { text: data.buyerName, size: 11, font: "Helvetica-Bold" },
          { text: data.buyerEmail, size: 9, color: MUTED },
          { text: order.shippingAddress.street, size: 9, color: MUTED },
          {
            text: `${order.shippingAddress.city}, ${order.shippingAddress.country} ${order.shippingAddress.postalCode}`,
            size: 9,
            color: MUTED,
          },
        ]
      );

      sectionTitle(doc, "Items");
      table(
        doc,
        [
          { label: "Description", width: CONTENT_WIDTH * 0.4 },
          { label: "HS code", width: CONTENT_WIDTH * 0.16 },
          { label: "Qty", width: CONTENT_WIDTH * 0.12, align: "right" },
          { label: "Unit price", width: CONTENT_WIDTH * 0.16, align: "right" },
          { label: "Amount", width: CONTENT_WIDTH * 0.16, align: "right" },
        ],
        [
          [
            data.productTitle,
            data.productHsCode ?? "—",
            String(order.quantity),
            `${order.unitPrice.toFixed(2)} ${order.currency}`,
            `${(order.unitPrice * order.quantity).toFixed(2)} ${order.currency}`,
          ],
        ]
      );

      totalsBox(doc, [
        { label: "Subtotal", value: `${(order.unitPrice * order.quantity).toFixed(2)} ${order.currency}` },
        { label: "Shipping", value: `${order.shippingCost.toFixed(2)} ${order.currency}` },
        { label: "Total", value: `${order.totalAmount.toFixed(2)} ${order.currency}`, emphasize: true },
      ]);

      complianceNotice(doc, order.complianceResult.warnings);
    });
  }

  static generatePackingList(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      const { order } = data;
      drawHeader(doc, "Packing List", order);

      sectionTitle(doc, "Ship to");
      card(doc, MARGIN, doc.y, CONTENT_WIDTH, [
        { text: order.shippingAddress.fullName, size: 11, font: "Helvetica-Bold" },
        { text: order.shippingAddress.street, size: 9, color: MUTED },
        {
          text: `${order.shippingAddress.city}, ${order.shippingAddress.state ? order.shippingAddress.state + " " : ""}${order.shippingAddress.postalCode}`,
          size: 9,
          color: MUTED,
        },
        { text: order.shippingAddress.country, size: 9, color: MUTED },
      ]);
      doc.y += 20;

      sectionTitle(doc, "Contents");
      table(
        doc,
        [
          { label: "Description", width: CONTENT_WIDTH * 0.7 },
          { label: "Quantity", width: CONTENT_WIDTH * 0.3, align: "right" },
        ],
        [[data.productTitle, String(order.quantity)]]
      );

      doc
        .fillColor(MUTED)
        .font("Helvetica")
        .fontSize(9)
        .text("This packing list accompanies the shipment for the above order.", MARGIN, doc.y);
    });
  }

  static generateCertificateOfOrigin(data: DocumentPdfData): Promise<Buffer> {
    return renderToBuffer((doc) => {
      const { order } = data;
      drawHeader(doc, "Certificate of Origin", order);

      sectionTitle(doc, "Parties");
      twoColumnCards(
        doc,
        [
          { text: "Exporter (Seller)", size: 8, color: MUTED, font: "Helvetica-Bold" },
          { text: data.sellerName, size: 11, font: "Helvetica-Bold" },
          { text: data.sellerEmail, size: 9, color: MUTED },
        ],
        [
          { text: "Consignee (Buyer)", size: 8, color: MUTED, font: "Helvetica-Bold" },
          { text: data.buyerName, size: 11, font: "Helvetica-Bold" },
          { text: order.shippingAddress.street, size: 9, color: MUTED },
          {
            text: `${order.shippingAddress.city}, ${order.shippingAddress.country} ${order.shippingAddress.postalCode}`,
            size: 9,
            color: MUTED,
          },
        ]
      );

      sectionTitle(doc, "Goods");
      table(
        doc,
        [
          { label: "Description", width: CONTENT_WIDTH * 0.34 },
          { label: "HS code", width: CONTENT_WIDTH * 0.16 },
          { label: "Qty", width: CONTENT_WIDTH * 0.1, align: "right" },
          { label: "Origin", width: CONTENT_WIDTH * 0.2 },
          { label: "Destination", width: CONTENT_WIDTH * 0.2 },
        ],
        [
          [
            data.productTitle,
            data.productHsCode ?? "Not on file",
            String(order.quantity),
            data.productOriginCountry,
            order.shippingAddress.country,
          ],
        ]
      );

      doc
        .fillColor(MUTED)
        .font("Helvetica")
        .fontSize(9)
        .text(
          "The undersigned certifies that the goods described above originate in the country shown, in accordance with the criteria specified for those goods under the applicable trade rules.",
          MARGIN,
          doc.y,
          { width: CONTENT_WIDTH }
        );

      doc.y += 40;
      const sigY = doc.y;
      doc.moveTo(MARGIN, sigY).lineTo(MARGIN + 220, sigY).lineWidth(1).strokeColor(BORDER).stroke();
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("Authorized signature", MARGIN, sigY + 6);

      doc.moveTo(MARGIN + 280, sigY).lineTo(MARGIN + 400, sigY).lineWidth(1).strokeColor(BORDER).stroke();
      doc.fillColor(MUTED).font("Helvetica").fontSize(8).text("Date", MARGIN + 280, sigY + 6);
    });
  }
}
