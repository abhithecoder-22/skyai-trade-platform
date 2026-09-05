import { ShippingQuoteInputModel, ShippingQuoteModel } from "../model/logistics.model";

// Real carrier-rate integration (DHL/FedEx APIs) is deferred pending API credentials.
// Until then, this computes a real weight/route-based estimate rather than a fixed
// number — it responds correctly to input, it's just not a live carrier rate yet.
const BASE_RATE_DOMESTIC = 5;
const BASE_RATE_INTERNATIONAL = 20;
const PER_KG_RATE = 2.5;
const LB_TO_KG = 0.453592;

function toKg(weight: number, unit: string): number {
  return unit === "LB" ? weight * LB_TO_KG : weight;
}

export class LogisticsUtils {
  static buildQuotes(input: ShippingQuoteInputModel): ShippingQuoteModel[] {
    const isInternational = input.originCountry !== input.destinationCountry;
    const base = isInternational ? BASE_RATE_INTERNATIONAL : BASE_RATE_DOMESTIC;
    const weightKg = Math.max(0, toKg(input.weight, input.weightUnit));

    return [
      {
        carrier: "DHL",
        service: isInternational ? "Express Worldwide" : "Domestic Express",
        cost: Math.round((base + weightKg * PER_KG_RATE) * 100) / 100,
        currency: "USD",
        estimatedDays: isInternational ? 4 : 2,
      },
      {
        carrier: "FedEx",
        service: isInternational ? "International Priority" : "Ground",
        cost: Math.round((base * 1.15 + weightKg * PER_KG_RATE * 0.9) * 100) / 100,
        currency: "USD",
        estimatedDays: isInternational ? 5 : 3,
      },
    ];
  }
}
