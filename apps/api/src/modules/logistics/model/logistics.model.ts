export interface ShippingQuoteInputModel {
  originCountry: string;
  destinationCountry: string;
  weight: number;
  weightUnit: string;
}

export interface ShippingQuoteModel {
  carrier: string;
  service: string;
  cost: number;
  currency: string;
  estimatedDays: number;
}

export interface ShippingQuoteResultModel {
  quotes: ShippingQuoteModel[];
}
