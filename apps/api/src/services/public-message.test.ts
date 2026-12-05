import { AI_UNAVAILABLE_MESSAGE, INPUT_PROBLEM_MESSAGE, sanitizePublicMessage } from "@lexio/shared";
import { describe, expect, it } from "vitest";

describe("sanitizePublicMessage", () => {
  it("substitui o JSON cru devolvido pela IA", () => {
    const leaked =
      'A consulta à IA falhou: {"error":{"code":404,"message":"This model models/gemini-2.5-flash is no longer available to new users."}}';

    expect(sanitizePublicMessage(leaked, AI_UNAVAILABLE_MESSAGE)).toBe(AI_UNAVAILABLE_MESSAGE);
  });

  it("preserva uma explicação curta e legível", () => {
    const message = "Casa é um substantivo, não um verbo.";
    expect(sanitizePublicMessage(message, INPUT_PROBLEM_MESSAGE)).toBe(message);
  });
});
