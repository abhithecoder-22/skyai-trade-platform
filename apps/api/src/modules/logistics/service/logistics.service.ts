import { LogisticsRepository } from "../repository/logistics.repository";
import { ShippingQuoteInputModel, ShippingQuoteResultModel } from "../model/logistics.model";
import { LogisticsUtils } from "../utils/logistics.utils";

export class LogisticsService {
  constructor(private readonly logisticsRepository: LogisticsRepository) {}

  async getQuote(input: ShippingQuoteInputModel): Promise<ShippingQuoteResultModel> {
    void this.logisticsRepository;
    return { quotes: LogisticsUtils.buildPlaceholderQuotes(input) };
  }
}
