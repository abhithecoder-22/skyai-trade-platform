import { CheckoutSessionModel } from "../model/payment.model";

export class PaymentUtils {
  static buildPlaceholderCheckout(orderId: string): CheckoutSessionModel {
    return {
      checkoutUrl: `https://checkout.stripe.com/placeholder?order=${orderId}`,
      sessionId: `cs_placeholder_${orderId}`,
    };
  }
}
