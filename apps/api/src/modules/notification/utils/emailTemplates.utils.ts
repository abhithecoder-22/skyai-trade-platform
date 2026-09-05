function wrapper(bodyHtml: string): string {
  return `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #0f172a;">
      <p style="font-size: 20px; font-weight: bold; margin-bottom: 24px;">
        SKY<span style="color:#2563eb">AI</span>
      </p>
      ${bodyHtml}
      <p style="margin-top: 32px; font-size: 12px; color: #64748b;">
        SKYAI — global trade platform
      </p>
    </div>
  `;
}

export class EmailTemplates {
  static verifyEmail(link: string): { subject: string; html: string } {
    return {
      subject: "Verify your SKYAI email address",
      html: wrapper(`
        <p>Thanks for registering with SKYAI — confirm your email address to finish setting up your account.</p>
        <p><a href="${link}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;">Verify email</a></p>
        <p style="font-size:13px;color:#64748b;">This link expires in 24 hours. If you didn't create this account, you can ignore this email.</p>
      `),
    };
  }

  static resetPassword(link: string): { subject: string; html: string } {
    return {
      subject: "Reset your SKYAI password",
      html: wrapper(`
        <p>We received a request to reset your SKYAI password.</p>
        <p><a href="${link}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;">Reset password</a></p>
        <p style="font-size:13px;color:#64748b;">This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
      `),
    };
  }

  static newOrderForSeller(opts: {
    productTitle: string;
    quantity: number;
    totalAmount: number;
    currency: string;
    orderUrl: string;
  }): { subject: string; html: string } {
    return {
      subject: `New order: ${opts.productTitle}`,
      html: wrapper(`
        <p>You've received a new order.</p>
        <p><strong>${opts.productTitle}</strong> × ${opts.quantity} — ${opts.totalAmount} ${opts.currency}</p>
        <p><a href="${opts.orderUrl}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;">View order</a></p>
      `),
    };
  }

  static paymentConfirmedForBuyer(opts: { productTitle: string; totalAmount: number; currency: string; orderUrl: string }): {
    subject: string;
    html: string;
  } {
    return {
      subject: "Payment confirmed — SKYAI order",
      html: wrapper(`
        <p>Your payment for <strong>${opts.productTitle}</strong> has been confirmed.</p>
        <p>Total charged: ${opts.totalAmount} ${opts.currency}</p>
        <p><a href="${opts.orderUrl}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;">View order</a></p>
      `),
    };
  }
}
