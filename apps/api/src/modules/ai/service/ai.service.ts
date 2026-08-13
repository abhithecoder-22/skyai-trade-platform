import { AiRepository } from "../repository/ai.repository";
import {
  GenerateDescriptionInputModel,
  GenerateDescriptionResultModel,
  SuggestHsCodeInputModel,
  SuggestHsCodeResultModel,
} from "../model/ai.model";
import { AiUtils } from "../utils/ai.utils";

export class AiService {
  constructor(private readonly aiRepository: AiRepository) {}

  async generateDescription(input: GenerateDescriptionInputModel): Promise<GenerateDescriptionResultModel> {
    await this.aiRepository.logRequest("generate-description", input);
    return { description: AiUtils.buildPlaceholderDescription(input) };
  }

  async suggestHsCode(input: SuggestHsCodeInputModel): Promise<SuggestHsCodeResultModel> {
    await this.aiRepository.logRequest("suggest-hs-code", input);
    return { suggestions: AiUtils.buildPlaceholderSuggestions(input) };
  }
}
