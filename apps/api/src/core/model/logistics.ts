import { LogisticsRepository } from "../../modules/logistics/repository/logistics.repository";
import { LogisticsService } from "../../modules/logistics/service/logistics.service";
import { LogisticsController } from "../../modules/logistics/controller/logistics.controller";

const logisticsRepository = new LogisticsRepository();
const logisticsService = new LogisticsService(logisticsRepository);
export const logisticsController = new LogisticsController(logisticsService);
