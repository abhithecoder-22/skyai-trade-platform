export interface GenerateDescriptionInputModel {
  title: string;
  category: string;
  keywords?: string[];
}

export interface GenerateDescriptionResultModel {
  description: string;
}

export interface SuggestHsCodeInputModel {
  description: string;
  category: string;
}

export interface HsCodeSuggestionModel {
  hsCode: string;
  description: string;
  confidence: number;
}

export interface SuggestHsCodeResultModel {
  suggestions: HsCodeSuggestionModel[];
}
