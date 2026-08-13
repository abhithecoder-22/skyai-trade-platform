import { AiRepository } from "../../modules/ai/repository/ai.repository";
import { AiService } from "../../modules/ai/service/ai.service";
import { AiController } from "../../modules/ai/controller/ai.controller";

const aiRepository = new AiRepository();
const aiService = new AiService(aiRepository);
export const aiController = new AiController(aiService);
