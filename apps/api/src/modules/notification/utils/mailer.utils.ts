import nodemailer, { Transporter } from "nodemailer";
import { config } from "../../../config";

let transporter: Transporter | null = null;

function isConfigured(): boolean {
  return Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);
}

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export class MailerUtils {
  /** Sends a real email if SMTP is configured; otherwise logs it to the
   *  console so nothing silently disappears in dev/before setup. Never
   *  throws — a failed/unconfigured email must not break the caller's flow
   *  (registration, order creation, payment webhook, etc.). */
  static async send(input: SendEmailInput): Promise<void> {
    if (!isConfigured()) {
      const links = [...input.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
      console.log(`[mailer] SMTP not configured — would have sent to ${input.to}: "${input.subject}"`);
      if (links.length > 0) {
        console.log(`[mailer] Link(s): ${links.join(", ")}`);
      }
      console.log(input.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
      return;
    }

    try {
      await getTransporter().sendMail({
        from: config.smtp.from,
        to: input.to,
        subject: input.subject,
        html: input.html,
      });
    } catch (err) {
      console.error(`[mailer] Failed to send email to ${input.to}:`, err);
    }
  }
}
