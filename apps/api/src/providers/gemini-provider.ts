import {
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
        "Configure GEMINI_API_KEY para gerar verbos novos. hacer, tener e ir já estão disponíveis.",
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
      const message = error instanceof Error ? error.message : "falha desconhecida";
      throw new AppError(502, `A consulta à IA falhou: ${message}`, "AI_UPSTREAM");
    }

    if (!text.trim()) {
      throw new AppError(502, "A IA devolveu uma resposta vazia.", "AI_EMPTY");
    }

    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AppError(502, "A IA devolveu JSON inválido.", "AI_INVALID_JSON");
    }

    let parsed: ReturnType<typeof parseAiPayload>;
    try {
      parsed = parseAiPayload(json);
    } catch {
      throw new AppError(
        502,
        "A IA devolveu uma ficha que não passou na validação. Tente regenerar.",
        "AI_SCHEMA",
      );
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
