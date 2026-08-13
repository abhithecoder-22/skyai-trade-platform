import { ShippingQuoteInputModel, ShippingQuoteModel } from "../model/logistics.model";

export class LogisticsUtils {
  static buildPlaceholderQuotes(input: ShippingQuoteInputModel): ShippingQuoteModel[] {
    return [
      {
        carrier: "DHL",
        service: "Express",
        cost: 45.0,
        currency: "USD",
        estimatedDays: 3,
      },
      {
        carrier: "FedEx",
        service: "International Priority",
        cost: 52.0,
        currency: "USD",
        estimatedDays: 4,
      },
    ];
  }
}
