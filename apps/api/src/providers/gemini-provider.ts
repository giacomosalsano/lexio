import {
  AI_UNAVAILABLE_MESSAGE,
  normalizeInfinitive,
  parseAiPayload,
  type VerbSheet,
} from "@lexio/shared";
import { GoogleGenAI, ThinkingLevel, type Schema, type ThinkingConfig } from "@google/genai";
import { AppError } from "../errors";
import type { ConjugationProvider } from "../repositories/types";
import { geminiReviewResponseSchema, geminiVerbResponseSchema } from "./gemini-schema";
import { CONJUGATION_SYSTEM_PROMPT, REVIEW_SYSTEM_PROMPT } from "./gemini-prompt";
import { applyReview } from "./gemini-review";

const GEMINI_35_FLASH_LITE = "gemini-3.5-flash-lite";

export type ModelRequest = {
  systemInstruction: string;
  contents: string;
  responseSchema: Schema;
  temperature: number;
};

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

function failureDetail(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export class GeminiConjugationProvider implements ConjugationProvider {
  private readonly client: GoogleGenAI | null;

  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly complete?: (request: ModelRequest) => Promise<string>,
  ) {
    this.client = complete || !apiKey ? null : new GoogleGenAI({ apiKey });
  }

  async conjugate(infinitive: string): Promise<VerbSheet> {
    if (!this.complete && !this.client) {
      throw new AppError(
        503,
        "Generating new verbs is unavailable right now. hacer, tener, and ir can already be looked up.",
        "AI_NOT_CONFIGURED",
      );
    }

    const drafted = await this.draft(infinitive);
    return this.review(drafted);
  }

  private async draft(infinitive: string): Promise<VerbSheet> {
    let text = "";
    try {
      text = await this.ask({
        systemInstruction: CONJUGATION_SYSTEM_PROMPT,
        contents: `Conjugate the Spanish infinitive "${infinitive}" using the requested JSON contract.`,
        responseSchema: geminiVerbResponseSchema,
        temperature: 0.2,
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_UPSTREAM", failureDetail(error, "unknown failure"));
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
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_SCHEMA", failureDetail(error, "invalid sheet"));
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

  /**
   * A second pass checks conjugations and the study tip. The draft is not
   * shown or saved when this pass fails.
   */
  private async review(draft: VerbSheet): Promise<VerbSheet> {
    let text = "";
    try {
      text = await this.ask({
        systemInstruction: REVIEW_SYSTEM_PROMPT,
        contents: `Review this conjugation sheet for "${draft.infinitive}" before it is shown. Correct the forms and the study tip, then return the full sheet.\n${JSON.stringify(draft)}`,
        responseSchema: geminiReviewResponseSchema,
        temperature: 0.1,
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_REVIEW", failureDetail(error, "review failed"));
    }

    if (!text.trim()) {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_REVIEW", "empty review");
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_REVIEW", "invalid review JSON");
    }

    try {
      return applyReview(draft, json);
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_REVIEW", failureDetail(error, "invalid review"));
    }
  }

  private async ask(request: ModelRequest): Promise<string> {
    if (this.complete) return this.complete(request);
    if (!this.client) {
      throw new AppError(
        503,
        "Generating new verbs is unavailable right now. hacer, tener, and ir can already be looked up.",
        "AI_NOT_CONFIGURED",
      );
    }
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: request.contents,
      config: {
        systemInstruction: request.systemInstruction,
        temperature: request.temperature,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
        responseSchema: request.responseSchema,
        thinkingConfig: thinkingConfigForModel(this.model),
      },
    });
    return response.text ?? "";
  }
}
