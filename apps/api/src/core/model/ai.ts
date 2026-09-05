import { AiRepository } from "../../modules/ai/repository/ai.repository";
import { AiService } from "../../modules/ai/service/ai.service";
import { AiController } from "../../modules/ai/controller/ai.controller";
import { ComplianceRepository } from "../../modules/compliance/repository/compliance.repository";

const aiRepository = new AiRepository();
const complianceRepository = new ComplianceRepository();
const aiService = new AiService(aiRepository, complianceRepository);
export const aiController = new AiController(aiService);
