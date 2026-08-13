import {
  GenerateDescriptionInputModel,
  HsCodeSuggestionModel,
  SuggestHsCodeInputModel,
} from "../model/ai.model";

export class AiUtils {
  static buildPlaceholderDescription(input: GenerateDescriptionInputModel): string {
    const keywords = input.keywords?.length ? ` featuring ${input.keywords.join(", ")}` : "";
    return `[AI Generated] Premium ${input.title} in the ${input.category} category${keywords}. High quality product suitable for global trade.`;
  }

  static buildPlaceholderSuggestions(input: SuggestHsCodeInputModel): HsCodeSuggestionModel[] {
    return [
      {
        hsCode: "0000.00",
        description: `Suggested code for: ${input.description.slice(0, 50)}...`,
        confidence: 0.5,
      },
    ];
  }
}
