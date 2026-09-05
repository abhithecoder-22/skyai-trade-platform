import OpenAI from "openai";
import { config } from "../../../config";
import {
  GenerateDescriptionInputModel,
  HsCodeSuggestionModel,
  SuggestHsCodeInputModel,
} from "../model/ai.model";
import { HsCodeModel } from "../../compliance/model/compliance.model";

// Groq's API is OpenAI-compatible, so the same SDK works — just a different
// base URL, key, and model. Groq's free tier needs no billing setup, unlike
// OpenAI, which is why it's the default provider here.
const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const GROQ_MODEL = "llama-3.3-70b-versatile";

let client: OpenAI | null = null;

function isConfigured(): boolean {
  return Boolean(config.ai.groqKey);
}

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: config.ai.groqKey, baseURL: GROQ_BASE_URL });
  }
  return client;
}

export class AiUtils {
  static isAiConfigured(): boolean {
    return isConfigured();
  }

  /** Falls back to a clearly-labeled template if no GROQ_API_KEY is configured —
   *  never pretends to be AI-generated when it isn't. */
  static buildPlaceholderDescription(input: GenerateDescriptionInputModel): string {
    const keywords = input.keywords?.length ? ` featuring ${input.keywords.join(", ")}` : "";
    return `${input.title} — ${input.category}${keywords}. (AI description generation is not configured yet; set GROQ_API_KEY to enable real AI-generated descriptions.)`;
  }

  static async generateDescription(input: GenerateDescriptionInputModel): Promise<string> {
    if (!isConfigured()) {
      return AiUtils.buildPlaceholderDescription(input);
    }

    try {
      const completion = await getClient().chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You write concise, appealing marketplace product descriptions for a global trade platform. Respond with only the description text, 2-3 sentences, no preamble.",
          },
          {
            role: "user",
            content: `Product title: ${input.title}\nCategory: ${input.category}${input.keywords?.length ? `\nKeywords: ${input.keywords.join(", ")}` : ""}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      });
      const description = completion.choices[0]?.message?.content?.trim();
      return description || AiUtils.buildPlaceholderDescription(input);
    } catch (err) {
      console.error("[ai] generateDescription failed, falling back to placeholder:", err);
      return AiUtils.buildPlaceholderDescription(input);
    }
  }

  /** Ranks/annotates real HS code candidates (from our own database) using AI when
   *  configured; without a key, returns the candidates with a fixed confidence. */
  static async rankHsCodeCandidates(
    input: SuggestHsCodeInputModel,
    candidates: HsCodeModel[]
  ): Promise<HsCodeSuggestionModel[]> {
    if (candidates.length === 0) {
      return [];
    }
    if (!isConfigured()) {
      return candidates.map((c) => ({ hsCode: c.code, description: c.description, confidence: 0.5 }));
    }

    try {
      const completion = await getClient().chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content:
              'You classify products against HS (Harmonized System) codes. Given a product description and a list of candidate HS codes, return a JSON object {"suggestions":[{"hsCode":string,"description":string,"confidence":number between 0 and 1}]} ranked by relevance, most relevant first. Only use HS codes from the candidate list.',
          },
          {
            role: "user",
            content: `Product description: ${input.description}\nCategory: ${input.category}\nCandidates: ${JSON.stringify(candidates)}`,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 300,
      });
      const raw = completion.choices[0]?.message?.content;
      if (!raw) throw new Error("empty AI response");
      const parsed = JSON.parse(raw) as { suggestions: HsCodeSuggestionModel[] };
      if (!Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
        throw new Error("no suggestions in AI response");
      }
      return parsed.suggestions;
    } catch (err) {
      console.error("[ai] rankHsCodeCandidates failed, falling back to unranked candidates:", err);
      return candidates.map((c) => ({ hsCode: c.code, description: c.description, confidence: 0.5 }));
    }
  }
}
