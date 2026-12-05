import {
  AI_UNAVAILABLE_MESSAGE,
  normalizeInfinitive,
  parseAiPayload,
  type VerbSheet,
} from "@lexio/shared";
import { GoogleGenAI } from "@google/genai";
import { AppError } from "../errors";
import type { ConjugationProvider } from "../repositories/types";
import { geminiVerbResponseSchema } from "./gemini-schema";
import { CONJUGATION_SYSTEM_PROMPT } from "./gemini-prompt";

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
        "A geração de verbos novos está indisponível no momento. hacer, tener e ir já podem ser consultados.",
        "AI_NOT_CONFIGURED",
      );
    }

    let text = "";
    try {
      const response = await this.client.models.generateContent({
        model: this.model,
        contents: `Conjugue o infinitivo espanhol "${infinitive}" no contrato JSON pedido.`,
        config: {
          systemInstruction: CONJUGATION_SYSTEM_PROMPT,
          temperature: 0.2,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
          responseSchema: geminiVerbResponseSchema,
          thinkingConfig: { thinkingBudget: 0 },
        },
      });
      text = response.text ?? "";
    } catch (error) {
      if (error instanceof AppError) throw error;
      const detail = error instanceof Error ? error.message : "falha desconhecida";
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_UPSTREAM", detail);
    }

    if (!text.trim()) {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_EMPTY", "resposta vazia");
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_INVALID_JSON", "JSON inválido");
    }

    let parsed: ReturnType<typeof parseAiPayload>;
    try {
      parsed = parseAiPayload(json);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "ficha inválida";
      throw new AppError(502, AI_UNAVAILABLE_MESSAGE, "AI_SCHEMA", detail);
    }

    if (!parsed.ok) {
      throw new AppError(422, parsed.rejectionReason, "NOT_A_VERB");
    }

    const sheet = {
      ...parsed.sheet,
      infinitive: normalizeInfinitive(parsed.sheet.infinitive),
    };

    if (sheet.infinitive !== infinitive) {
      throw new AppError(
        422,
        `Esse termo não é o infinitivo. Tente “${sheet.infinitive}”.`,
        "NOT_INFINITIVE",
      );
    }

    return sheet;
  }
}
