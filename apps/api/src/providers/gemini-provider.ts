import {
  AI_UNAVAILABLE_MESSAGE,
  normalizeInfinitive,
  parseAiPayload,
  type VerbSheet,
} from "@lexio/shared";
import { GoogleGenAI, ThinkingLevel, type ThinkingConfig } from "@google/genai";
import { AppError } from "../errors";
import type { ConjugationProvider } from "../repositories/types";
import { geminiVerbResponseSchema } from "./gemini-schema";
import { CONJUGATION_SYSTEM_PROMPT } from "./gemini-prompt";

const GEMINI_35_FLASH_LITE = "gemini-3.5-flash-lite";

/**
 * gemini-3.5-flash-lite rejects thinkingBudget 0 with INVALID_ARGUMENT.
 * The smallest supported thinking level keeps the sheet request valid.
 */
export function thinkingConfigForModel(model: string): ThinkingConfig {
  const name = model.split("/").pop() ?? model;
  if (name === GEMINI_35_FLASH_LITE) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  return { thinkingBudget: 0 };
}

export class GeminiConjugationProvider implements ConjugationProvider {
  private readonly client: GoogleGenAI | null;

  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {
    this.client = apiKey ? new GoogleGenAI({ apiKey }) : null;
  }

  async conjugate(infinitive: string): Promise<VerbSheet> {
    if (!this.client) {
      throw new AppError(
        503,
        "Generating new verbs is unavailable right now. hacer, tener, and ir can already be looked up.",
        "AI_NOT_CONFIGURED",
      );
    }

    let text = "";
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: `Conjugate the Spanish infinitive "${infinitive}" using the requested JSON contract.`,
        config: {
          systemInstruction: CONJUGATION_SYSTEM_PROMPT,
          temperature: 0.2,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
          responseSchema: geminiVerbResponseSchema,
          thinkingConfig: thinkingConfigForModel(this.model),
        },
      });
      text = response.text ?? "";
    } catch (error) {
      if (error instanceof AppError) throw error;
      const detail = error instanceof Error ? error.message : "unknown failure";
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_UPSTREAM", detail);
    }

    if (!text.trim()) {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_EMPTY", "empty response");
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_INVALID_JSON", "invalid JSON");
    }

    let parsed: ReturnType<typeof parseAiPayload>;
    try {
      parsed = parseAiPayload(json);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "invalid sheet";
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_SCHEMA", detail);
    }

    if (!parsed.ok) {
      const failure = new AppError(422, parsed.rejectionReason, "NOT_A_VERB");
      if (parsed.suggestion && parsed.suggestion !== infinitive) {
        failure.suggestion = parsed.suggestion;
      }
      throw failure;
    }

    const sheet = {
      ...parsed.sheet,
      infinitive: normalizeInfinitive(parsed.sheet.infinitive),
    };

    if (sheet.infinitive !== infinitive) {
      const failure = new AppError(
        422,
        `That term is not the infinitive. Try “${sheet.infinitive}”.`,
        "NOT_INFINITIVE",
      );
      failure.suggestion = sheet.infinitive;
      throw failure;
    }

    return sheet;
  }
}
