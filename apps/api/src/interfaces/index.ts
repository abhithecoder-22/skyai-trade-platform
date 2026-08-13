export interface IAIProvider {
  generateProductDescription(input: {
    title: string;
    category: string;
    keywords?: string[];
  }): Promise<{ description: string }>;

  suggestHsCode(input: {
    description: string;
    category: string;
  }): Promise<{ suggestions: Array<{ hsCode: string; description: string; confidence: number }> }>;
}

export interface IPaymentProvider {
  createCheckoutSession(input: {
    orderId: string;
    amount: number;
    currency: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<{ checkoutUrl: string; sessionId: string }>;

  handleWebhook(payload: Buffer, signature: string): Promise<{ event: string; orderId?: string }>;
}

export interface ILogisticsProvider {
  getQuote(input: {
    originCountry: string;
    destinationCountry: string;
    weight: number;
    weightUnit: string;
  }): Promise<Array<{
    carrier: string;
    service: string;
    cost: number;
    currency: string;
    estimatedDays: number;
  }>>;

  trackShipment(trackingNumber: string): Promise<{
    status: string;
    events: Array<{ date: string; description: string; location?: string }>;
  }>;
}
