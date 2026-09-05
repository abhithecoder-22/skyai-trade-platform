import { AiRepository } from "../repository/ai.repository";
import { ComplianceRepository } from "../../compliance/repository/compliance.repository";
import {
  GenerateDescriptionInputModel,
  GenerateDescriptionResultModel,
  SuggestHsCodeInputModel,
  SuggestHsCodeResultModel,
} from "../model/ai.model";
import { HsCodeModel } from "../../compliance/model/compliance.model";
import { AiUtils } from "../utils/ai.utils";

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that", "your", "our", "are", "was",
  "not", "all", "any", "into", "over", "under", "you", "its", "it's",
]);

/** A single-word `contains` search against short reference-data descriptions
 *  rarely matches a full free-text product description — pull out the
 *  meaningful words instead and search on each. */
function extractKeywords(text: string): string[] {
  return [...new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? [])]
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .slice(0, 8);
}

export class AiService {
  constructor(
    private readonly aiRepository: AiRepository,
    private readonly complianceRepository: ComplianceRepository
  ) {}

  async generateDescription(input: GenerateDescriptionInputModel): Promise<GenerateDescriptionResultModel> {
    await this.aiRepository.logRequest("generate-description", input);
    const description = await AiUtils.generateDescription(input);
    return { description };
  }

  async suggestHsCode(input: SuggestHsCodeInputModel): Promise<SuggestHsCodeResultModel> {
    await this.aiRepository.logRequest("suggest-hs-code", input);

    // Real candidates come from our own HS code reference data (searched by
    // keyword against the product description/category) — AI then ranks
    // them when configured, rather than inventing codes from scratch.
    const keywords = extractKeywords(`${input.description} ${input.category}`);
    const results = await Promise.all(keywords.map((kw) => this.complianceRepository.searchHsCodes(kw)));

    const byCode = new Map<string, HsCodeModel>();
    for (const list of results) {
      for (const hs of list) byCode.set(hs.code, hs);
    }
    const candidates = [...byCode.values()].slice(0, 10);

    const suggestions = await AiUtils.rankHsCodeCandidates(input, candidates);
    return { suggestions };
  }
}
