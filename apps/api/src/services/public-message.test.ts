import { AI_UNAVAILABLE_MESSAGE, INPUT_PROBLEM_MESSAGE, sanitizePublicMessage } from "@lexio/shared";
import { describe, expect, it } from "vitest";

describe("sanitizePublicMessage", () => {
  it("replaces the raw JSON returned by the AI", () => {
    const leaked =
      'The AI request failed: {"error":{"code":404,"message":"This model models/gemini-2.5-flash is no longer available to new users."}}';

    expect(sanitizePublicMessage(leaked, AI_UNAVAILABLE_MESSAGE)).toBe(AI_UNAVAILABLE_MESSAGE);
  });

  it("keeps a short readable explanation", () => {
    const message = "Casa é um substantivo, não um verbo.";
    expect(sanitizePublicMessage(message, INPUT_PROBLEM_MESSAGE)).toBe(message);
  });
});
