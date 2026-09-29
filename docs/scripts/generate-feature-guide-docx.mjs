/**
 * Generates docs/SKYAI_Feature_Guide.docx — a plain-language, in-depth
 * walkthrough of every feature and term in the platform, for a
 * non-technical audience (client-facing).
 * Run: node docs/scripts/generate-feature-guide-docx.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
  PageBreak,
} from "docx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "SKYAI_Feature_Guide.docx");

function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 160 } });
}
function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 260, after: 100 } });
}
function h3(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 80 } });
}
function p(text, opts = {}) {
  return new Paragraph({ spacing: { after: 110 }, children: [new TextRun({ text, ...opts })] });
}
function bullet(text) {
  return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 60 } });
}
function subBullet(text) {
  return new Paragraph({ text, bullet: { level: 1 }, spacing: { after: 50 } });
}
function numbered(text, n) {
  return new Paragraph({
    spacing: { after: 60 },
    children: [new TextRun({ text: `${n}. `, bold: true }), new TextRun({ text })],
  });
}
function term(label, desc) {
  return new Paragraph({
    spacing: { after: 90 },
    children: [new TextRun({ text: `${label} — `, bold: true }), new TextRun({ text: desc })],
  });
}
function who(text) {
  return new Paragraph({
    spacing: { after: 110 },
    children: [
      new TextRun({ text: "Who uses it: ", bold: true, italics: true, color: "1E3A5F" }),
      new TextRun({ text, italics: true, color: "444444" }),
    ],
  });
}
function example(text) {
  return new Paragraph({
    spacing: { after: 110 },
    indent: { left: 360 },
    children: [
      new TextRun({ text: "Example: ", bold: true, italics: true, color: "1E3A5F" }),
      new TextRun({ text, italics: true, color: "444444" }),
    ],
  });
}
function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}
function table(headers, rows) {
  const headerCells = headers.map(
    (h) =>
      new TableCell({
        shading: { fill: "1E3A5F", type: ShadingType.CLEAR },
        children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: "FFFFFF" })] })],
      })
  );
  const dataRows = rows.map(
    (row) =>
      new TableRow({ children: row.map((cell) => new TableCell({ children: [new Paragraph({ text: cell })] })) })
  );
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
    rows: [new TableRow({ children: headerCells }), ...dataRows],
  });
}
function spacer() {
  return new Paragraph({ spacing: { after: 160 } });
}

const doc = new Document({
  creator: "SKYAI",
  title: "SKYAI Feature Guide",
  description: "An in-depth, plain-language walkthrough of every feature, screen, and term in the SKYAI platform.",
  sections: [
    {
      properties: {},
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [new TextRun({ text: "SKYAI", bold: true, size: 56, color: "1E3A5F" })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 80 },
          children: [new TextRun({ text: "Feature Guide", size: 28 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          children: [new TextRun({ text: "A complete, plain-language walkthrough of the platform", size: 20, color: "666666", italics: true })],
        }),
        p(
          "This guide explains every feature in SKYAI in plain language — what it does, who it's for, exactly how to use it, and what every specialized term means the first time it comes up. No technical or trade background is assumed."
        ),
        p(
          "It's organized in the order a person would actually encounter these features: creating an account, browsing or listing products, buying and selling, handling compliance, tracking shipments, and finally the admin tools that oversee all of it."
        ),
        spacer(),

        // ============================================================
        h1("1. Accounts & Getting Started"),

        h2("1.1 The three account types"),
        p("Every person on SKYAI is one of three types, chosen at registration and fixed for that account from then on:"),
        table(
          ["Type", "What they can do", "Typical user"],
          [
            ["Buyer", "Browse products, purchase, track orders, download trade paperwork", "A business sourcing goods from abroad"],
            ["Seller", "List products for sale, fulfil and ship orders, view sales performance", "An exporter or manufacturer"],
            ["Admin", "Oversee the whole platform — moderate accounts and listings, resolve compliance issues, manage shipment tracking", "The platform operator's own staff"],
          ]
        ),
        spacer(),
        p("Admin accounts are not self-service — they're created directly by the platform operator, since they carry oversight powers no ordinary user should be able to grant themselves."),

        h2("1.2 Registering an account"),
        p("A new user chooses Buyer or Seller on the registration page — this single choice decides which dashboard, navigation menu, and set of tools they see from that point forward. It cannot be changed later without creating a new account."),
        numbered("Fill in name, email, password, and (for a seller) optionally a company name.", 1),
        numbered("Submit the form. The account exists immediately, but is not yet usable for sensitive actions until verified.", 2),
        numbered("An email arrives with a one-time verification link, valid for 24 hours.", 3),
        numbered("Clicking the link confirms the email address belongs to a real, reachable inbox, and fully activates the account.", 4),
        example("A seller named Priya registers with her business email. She gets a \"Verify your SKYAI email address\" email seconds later, clicks the link, and can now log in and start listing products."),

        h2("1.3 Logging in"),
        p("Returning users log in with their email and password. On success, they land on the dashboard that matches their role — a buyer sees their order history, a seller sees their listings, an admin sees platform statistics."),

        h2("1.4 Signing in with Google (optional)"),
        p("Instead of a password, a user can click \"Sign in with Google\" on the login page. This opens Google's own secure sign-in screen; once approved there, SKYAI creates (or reuses, if the email matches) the same kind of account automatically — no password is ever set or needed for that account."),
        p("A user who signs in this way will see a note on their Profile page explaining that their account is managed through Google, in place of the usual \"change password\" option."),

        h2("1.5 Forgotten password"),
        p("The login page's \"Forgot password?\" link sends a reset email with a link valid for one hour. Following it lets the user set a new password immediately — the old one stops working the moment the new one is saved."),

        h2("1.6 Profile"),
        p("Every account has a Profile page showing their name, email, role, and (for sellers) company details, with the ability to update these and change their password (except for Google-linked accounts, as above)."),

        pageBreak(),

        // ============================================================
        h1("2. Marketplace (Buyer-facing)"),
        p("The Marketplace is SKYAI's public storefront — every active product listing appears here, searchable and filterable, and it's visible even to a visitor who hasn't logged in (though buying requires an account)."),
        who("Buyers, and anyone browsing before signing up."),

        h2("2.1 Searching"),
        p("A single search box matches against product titles and descriptions as the user types."),

        h2("2.2 Filtering"),
        p("Every filter can be combined with every other filter at the same time — a buyer can narrow by category AND currency AND price range all at once, not one at a time."),
        bullet("Category — checkboxes, more than one can be selected together (e.g. both \"Food\" and \"Electronics\")"),
        bullet("Currency — same multi-select behavior, for buyers comparing prices across currencies"),
        bullet("Country of origin — restrict results to products shipping from a specific country"),
        bullet("HS code — search or filter by the product's customs classification directly"),
        bullet("Price range — a two-handle slider sets a minimum and maximum price together"),
        bullet("Has photos — hide listings that haven't uploaded any product images"),

        h2("2.3 Sorting"),
        p("Results can be ordered Newest first, Price (low to high), or Title (A to Z), via the sort control next to the results count."),

        h2("2.4 Product detail page"),
        p("Clicking any listing opens its full page: a photo gallery with a thumbnail strip, the price and currency, category, country of origin, the seller's name, and two actions — Add to cart, or Buy now (which skips the cart and goes straight to checkout for that one item)."),

        pageBreak(),

        // ============================================================
        h1("3. Adding & Managing a Product (Seller)"),
        p("\"Add Product\" is how a seller creates a new listing. Every field exists because it's either something a buyer needs to decide whether to purchase, or something the compliance system needs to check the shipment against."),
        who("Sellers."),

        h2("3.1 Step-by-step: creating a listing"),
        numbered("From the seller dashboard, open Products, then click \"+ Add product.\" This opens a dedicated page — separate from the listing and editing pages, so nothing is ever half-filled-in by accident on the wrong screen.", 1),
        numbered("Enter a Title and choose a Category from the dropdown.", 2),
        numbered("Write a Description, or click \"✨ Generate with AI\" — this calls a live AI model with the title and category already entered, and writes a full draft description in seconds. The seller can edit anything it produces before publishing.", 3),
        numbered("Upload one or more product Photos by dragging them in or browsing. A thumbnail preview appears immediately.", 4),
        numbered("Enter the HS code (see Section 4 for what this is) — either type to search SKYAI's own reference list of codes as you type, or click \"✨ Suggest with AI\" for a ranked list of likely codes with confidence percentages, based on the description already written.", 5),
        numbered("Enter the Origin country — the country this specific product physically ships from. This must be set per product, since one seller account might source or manufacture different products in different countries.", 6),
        numbered("Enter the Price and currency.", 7),
        numbered("Click Publish. The listing is now live and searchable on the Marketplace immediately.", 8),
        example("A seller lists \"Ethiopian Yirgacheffe Coffee Beans.\" Clicking Generate with AI produces a full paragraph describing origin, tasting notes, and grade. Typing \"coffee\" into the HS code field, or clicking Suggest with AI, surfaces 0901.21 — \"Coffee, roasted\" — with a 97% confidence score."),

        h2("3.2 Managing existing listings"),
        p("The Products page lists every item this seller has published, each with an actions menu offering:"),
        bullet("View — see the listing exactly as a buyer would"),
        bullet("Edit — change any field and re-save"),
        bullet("Deactivate — removes it from marketplace search results without deleting it or its order history; it can be reactivated later"),

        pageBreak(),

        // ============================================================
        h1("4. Key Term — HS Code"),
        term(
          "HS Code (Harmonized System code)",
          "A standardized code that every country's customs authority uses to identify what a physical product is, for the purposes of duties, restrictions, and trade statistics. It's an international standard — the same code system is recognized by essentially every country in the world. Every product traded internationally needs one."
        ),
        term(
          "Why SKYAI asks for it",
          "The HS code is the backbone of the compliance checking explained in Section 6 — some codes are flagged as needing an export license, and some countries restrict shipments of specific HS code categories (for example, electronics, chemicals, or live animals) while allowing everything else through freely."
        ),
        term(
          "HS chapter",
          "The first two digits of an HS code (e.g. the \"85\" in 8517.62) group related products together — \"85\" covers electrical machinery and equipment. Some compliance rules apply at this broader chapter level rather than to one exact code, so an entire category of products can be restricted at once."
        ),
        example("8517.62 (routers) and 8542.31 (computer chips) are different specific products, but both fall under chapter 85 — so a rule restricting chapter 85 to a given country blocks both, while leaving, say, 0901.11 (coffee) untouched."),

        pageBreak(),

        // ============================================================
        h1("5. Cart, Checkout & Payment (Buyer)"),
        who("Buyers."),

        h2("5.1 Shopping cart"),
        p("Products can be added to a cart and purchased together in a single checkout, with quantities adjustable before paying."),
        term(
          "One seller per cart",
          "A cart can only ever hold products from a single seller at a time. Trying to add a product from a different seller is blocked, with an explanation shown. This keeps every payment a simple, single transaction to one seller's account, rather than needing to be split automatically across several."
        ),

        h2("5.2 Checkout & payment"),
        p("Checkout opens a secure payment window powered by Razorpay, a payment gateway. The buyer enters card details there directly — SKYAI itself never sees or stores the card number."),
        numbered("Buyer clicks Checkout (or Buy now on a single product).", 1),
        numbered("The Razorpay payment window opens, showing the order total.", 2),
        numbered("The buyer enters card details and confirms payment.", 3),
        numbered("On success, the order automatically updates to Paid — no manual step or admin action is needed.", 4),
        p("The platform is currently running in test mode, meaning real cards are not charged — a designated test card number stands in for a real one during development and demonstrations."),

        h2("5.3 Why payment confirmation is reliable"),
        p("Payment confirmation runs through two independent channels that both arrive at the same result: an automatic message from Razorpay's own servers, and a confirmation sent directly from the buyer's browser the moment payment succeeds. Either one alone is enough to mark the order Paid, so a delay or hiccup in one channel doesn't leave an order stuck in limbo."),

        pageBreak(),

        // ============================================================
        h1("6. Trade Compliance — \"How do I get compliance approved?\""),
        p(
          "Before an order can be paid for, SKYAI automatically checks whether the shipment is legally allowed to proceed. This happens instantly and invisibly for the overwhelming majority of orders — a buyer in an unrestricted country buying an unrestricted product never sees any of this. This section explains what happens on the rare order where a check does flag something, and exactly how to get it resolved."
        ),

        h2("6.1 What gets checked, and by what"),
        term(
          "Restricted country",
          "Some destination countries are blocked from receiving certain — or all — shipments, based on real-world trade sanctions and export restrictions. If a buyer's shipping address matches a restricted country (and, if the restriction is scoped to specific goods, the product's HS chapter also matches), the order is stopped before it can be paid for."
        ),
        term(
          "Blanket restriction",
          "A restriction with no product scope — every product shipping to that country is blocked, regardless of what it is. This is how a full trade embargo is represented."
        ),
        term(
          "Scoped restriction",
          "A restriction limited to one HS chapter — only products in that category are blocked to that country; everything else can still ship there freely."
        ),
        example(
          "A restriction on Russia scoped to chapter 85 (electronics) blocks a router or a computer chip shipping there, but a coffee order to the same country goes through completely normally — same country, different product category."
        ),
        term(
          "Export license flag",
          "Separately, some HS codes are flagged as typically requiring a government export license (pharmaceuticals, live animals, and dual-use electronics are common examples). This shows the buyer an informational warning at checkout, but — unlike a restricted-country match — it does not stop the order. It's a heads-up, not a block."
        ),

        h2("6.2 What happens when an order is restricted"),
        p("The order is not simply rejected. It's created with a status of Compliance Hold, and sits there — visible to everyone involved — until it's resolved. While on hold:"),
        bullet("The buyer cannot pay for it — the Pay button is unavailable"),
        bullet("The seller cannot ship it"),
        bullet("Both the buyer and seller see a clear banner explaining the order is on hold and why"),
        bullet("The order appears flagged in the Admin Orders screen so nothing sits unnoticed"),

        h2("6.3 Resolving a held order — the approval process"),
        p("Only an Admin can resolve a compliance hold. This mirrors how a real company's trade compliance team works — a held shipment needs a person to make a judgment call, not an automatic override."),
        numbered("An admin opens the held order — it's visually flagged in the Admin Orders list, so it's easy to find.", 1),
        numbered("The order page shows the exact reason it was held (for example, \"Comprehensive trade sanctions\").", 2),
        numbered("The admin adds an optional note explaining their decision (for example, \"Export license confirmed\").", 3),
        numbered("Approve — releases the order back to its normal Pending status. The buyer can now pay, and the order proceeds through the rest of its lifecycle exactly like any other order.", 4),
        numbered("Reject — cancels the order permanently. Nothing further can happen to it.", 5),
        p("Whichever decision is made, both the buyer and seller immediately see a banner on the order recording the decision, who made it, when, and any note attached — a permanent record of why the order was allowed or refused."),

        h2("6.4 Testing this yourself"),
        p("Three country codes are pre-loaded as fully restricted for testing and demonstration: KP (North Korea), IR (Iran), and SY (Syria). Placing any order to one of these destinations will trigger a compliance hold immediately, which can then be approved or rejected as an admin to see both outcomes."),

        pageBreak(),

        // ============================================================
        h1("7. Order Status — What Each Stage Means"),
        p("Every order moves through a small set of statuses. Together they tell anyone looking at an order exactly where it stands without needing to ask."),
        table(
          ["Status", "Meaning"],
          [
            ["Pending", "Order placed, awaiting payment"],
            ["Compliance Hold", "Held for admin review before it can proceed — see Section 6"],
            ["Paid", "Payment received — the seller can now ship it"],
            ["Shipped", "The seller has handed it off for delivery, and it's now in the shipment tracking pipeline (Section 8)"],
            ["Delivered", "The buyer has confirmed they received it — this is the final, successful state"],
            ["Cancelled", "The order was stopped and will not proceed (for example, rejected during compliance review)"],
            ["Refunded", "Payment was returned to the buyer"],
          ]
        ),
        spacer(),
        p("On the order's own page, this journey is also shown as a simple visual progress bar: Order placed → Confirmed → Dispatched → Delivered — so its status is obvious at a glance, without reading any text."),

        h2("7.1 A complete order's journey, start to finish"),
        numbered("A buyer finds a product and places an order — status: Pending.", 1),
        numbered("(If the destination is restricted, it becomes Compliance Hold here instead, and needs admin approval before continuing — see Section 6.)", 2),
        numbered("The buyer pays — status: Paid.", 3),
        numbered("The seller marks it shipped, entering a carrier and tracking number — status: Shipped.", 4),
        numbered("The order moves through the shipment tracking pipeline (Section 8) as it travels.", 5),
        numbered("The buyer confirms delivery — status: Delivered. The order is now complete.", 6),

        pageBreak(),

        // ============================================================
        h1("8. Shipment Tracking"),
        p(
          "Once a seller marks an order shipped, it enters a six-stage tracking pipeline that mirrors how a real parcel moves through a logistics network: Label created → Picked up → In transit → Customs → Out for delivery → Delivered."
        ),
        who("The seller starts it; an admin moves it forward; the buyer and seller both watch it happen."),

        h2("8.1 How it works today"),
        p(
          "Live, automatic tracking from a real carrier (such as DHL or FedEx) is not yet connected — that requires carrier API credentials the client will provide when ready. Until then, this pipeline is operated manually by an admin, who advances it one stage at a time as a stand-in for what the carrier's own system would eventually report automatically."
        ),
        numbered("The seller marks an order Shipped and enters a carrier name and tracking number. This creates the shipment record at stage one, Label created.", 1),
        numbered("An admin opens the order and uses the \"Advance shipment\" control to move it to the next stage, entering a location and an optional note each time.", 2),
        numbered("Every advance is recorded permanently in a Tracking History list underneath the progress bar — who moved it, to what stage, where, and when.", 3),
        numbered("The pipeline can only move forward — an admin cannot accidentally (or deliberately) move a shipment backward to an earlier stage.", 4),
        numbered("An Exception stage exists separately, and can be applied at any point, to flag a real-world shipping problem (e.g. a customs delay or a lost parcel) without breaking the normal forward sequence.", 5),

        h2("8.2 Confirming delivery"),
        p(
          "Once the tracking pipeline reaches its own Delivered stage, the buyer sees a \"Confirm delivery\" button appear on their view of the order. Clicking it is what finally moves the order's own status (Section 7) to Delivered — this is deliberately a separate, buyer-confirmed step, since only the buyer can actually know the parcel arrived in good order."
        ),

        pageBreak(),

        // ============================================================
        h1("9. Trade Documents"),
        p("Real paperwork that customs and buyers actually need for an international shipment — generated automatically the moment it's needed, never filled in by hand."),
        table(
          ["Document", "What's in it", "When it's generated"],
          [
            ["Invoice", "An itemized bill: product, quantity, unit price, shipping cost, and total, with the buyer and seller's details", "As soon as payment succeeds"],
            ["Packing List", "What's physically inside the shipment, the quantity, and the delivery address", "As soon as payment succeeds"],
            ["Certificate of Origin", "A formal certification of which country the goods were manufactured in, with a signature line — commonly required by customs authorities for cross-border shipments", "Only for international (cross-border) orders"],
          ]
        ),
        spacer(),
        p(
          "A domestic order (buyer and seller in the same country) never generates a Certificate of Origin, since it isn't a legally relevant document for a shipment that never crosses a border."
        ),
        p("Every document is a properly formatted PDF, branded with the SKYAI logo, and both the buyer and seller can download it at any time from the order's page once it exists."),

        pageBreak(),

        // ============================================================
        h1("10. Admin Console"),
        p("A set of screens visible only to admin accounts, for overseeing the entire platform. It's organized as separate, focused pages rather than one long page, so each task has its own dedicated space."),

        h2("10.1 Overview"),
        p("Platform-wide totals — total users, total products, total orders, and total revenue — shown as summary tiles, plus two trend charts: revenue and order volume over the last 14 days. This is the first thing an admin sees, and answers \"how is the platform doing\" at a glance."),

        h2("10.2 Orders"),
        p("Every order on the platform, regardless of buyer or seller, in one list — with anything on Compliance Hold visually flagged so it can't be missed. Opening an order from here gives the same full order page described throughout this guide, including the compliance review and shipment advance tools."),

        h2("10.3 Users"),
        p("Every registered account, with the ability to Suspend an account (immediately blocks that person from using the platform) or Reactivate a previously suspended one."),

        h2("10.4 Products"),
        p("Every product listing across every seller, with the ability to Approve or Reject a listing — a rejected listing disappears from the public marketplace immediately."),

        h2("10.5 HS Codes"),
        p("The reference list of Harmonized System codes used everywhere else in the platform (product listings, AI suggestions, compliance checks). An admin can add a new code, edit an existing one's description, toggle whether it requires an export license, or remove one entirely."),

        h2("10.6 Restricted Countries"),
        p("The list that every compliance check (Section 6) runs against. An admin can add a new restriction — a country code, and optionally an HS chapter to scope it to — with a reason, or remove or deactivate an existing one. Any change here takes effect on the very next order placed."),

        pageBreak(),

        // ============================================================
        h1("11. Seller Analytics"),
        p(
          "On the Seller Overview screen, a seller sees their own performance summarized as charts rather than having to read through a raw order table: a 14-day revenue trend, a 14-day order-count trend, and a breakdown of their orders by current status. Every chart reflects that seller's own real orders and updates immediately as new ones come in — nothing here is a sample or placeholder."
        ),

        // ============================================================
        h1("12. Notifications"),
        p("SKYAI sends automatic emails at the moments that matter, so no one has to keep refreshing their dashboard to find out something happened:"),
        bullet("Email verification — sent immediately on registration"),
        bullet("Password reset — sent on request, with a one-hour link"),
        bullet("New order notification — sent to the seller the moment a buyer places an order against their listing"),
        bullet("Payment confirmation — sent to the buyer the moment their payment succeeds"),

        pageBreak(),

        // ============================================================
        h1("13. Frequently Asked Questions"),

        h3("Can a seller also be a buyer?"),
        p("Not on the same account — the role is fixed at registration. A person wanting both would register two separate accounts with two different emails."),

        h3("What happens if a payment fails partway through?"),
        p("The order simply stays Pending — nothing is charged, and the buyer can retry payment on the same order at any time."),

        h3("Can an order go backward in status once it's shipped?"),
        p("No. Shipment tracking (Section 8) only ever moves forward, and order status (Section 7) follows the same one-directional path, aside from the Cancelled/Refunded end states."),

        h3("Who decides if a compliance hold is approved or rejected?"),
        p("Only an admin account — see Section 6.3. Neither the buyer nor the seller has any way to act on a held order themselves."),

        h3("Does every order get a Certificate of Origin?"),
        p("No — only international (cross-border) orders. A domestic order only ever produces an Invoice and Packing List."),

        h3("What test card should be used to try out payment?"),
        p("4100 2800 0000 1007, with any future expiry date and any 3-digit CVV — this is the specific test card the payment provider requires for its test/sandbox mode."),

        h3("Which country codes trigger a compliance hold for testing?"),
        p("KP (North Korea), IR (Iran), and SY (Syria) are pre-loaded as fully restricted destinations."),

        // ============================================================
        h1("14. Glossary — Every Term in One Place"),
        term("Buyer", "An account that purchases products."),
        term("Seller", "An account that lists and sells products."),
        term("Admin", "An account with oversight of the whole platform."),
        term("HS Code", "The international standard code identifying what a traded product is, used by customs worldwide."),
        term("HS Chapter", "The first two digits of an HS code, grouping related products into a broader category."),
        term("Restricted Country", "A destination that some or all shipments are blocked from reaching, due to trade sanctions."),
        term("Blanket Restriction", "A country restriction with no product scope — everything is blocked."),
        term("Scoped Restriction", "A country restriction limited to one HS chapter — only that category is blocked."),
        term("Export License Flag", "An informational warning that a product's HS code typically needs a government export license; does not block the order."),
        term("Compliance Hold", "The order status assigned when a restricted-country match is found; requires admin review to proceed."),
        term("Compliance Review", "The admin action of approving or rejecting a held order."),
        term("Shipment Tracking Pipeline", "The six-stage process (Label created through Delivered) a shipped order moves through."),
        term("Trade Documents", "The Invoice, Packing List, and (for international orders) Certificate of Origin generated for a paid order."),
        term("Certificate of Origin", "A document certifying which country goods were manufactured in, used for international shipments."),

        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 400 },
          children: [new TextRun({ text: "— End of document —", italics: true, color: "666666" })],
        }),
      ],
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(OUT, buffer);
console.log(`Created: ${OUT}`);
