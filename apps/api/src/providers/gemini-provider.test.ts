import { ThinkingLevel } from "@google/genai";
import { describe, expect, it } from "vitest";
import { thinkingConfigForModel } from "./gemini-provider";
import { geminiVerbResponseSchema } from "./gemini-schema";

function schemaKeys(value: unknown, keys = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) schemaKeys(item, keys);
    return keys;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      schemaKeys(child, keys);
    }
  }
  return keys;
}

describe("thinkingConfigForModel", () => {
  it("does not send a zero thinking budget to gemini-3.5-flash-lite", () => {
    expect(thinkingConfigForModel("gemini-3.5-flash-lite")).toEqual({
      thinkingLevel: ThinkingLevel.MINIMAL,
    });
    expect(thinkingConfigForModel("models/gemini-3.5-flash-lite")).toEqual({
      thinkingLevel: ThinkingLevel.MINIMAL,
    });
  });

  it("keeps thinking disabled on models that accept a zero budget", () => {
    expect(thinkingConfigForModel("gemini-2.5-flash")).toEqual({ thinkingBudget: 0 });
  });
});

describe("geminiVerbResponseSchema", () => {
  it("omits nested array length limits that Gemini cannot serve", () => {
    const keys = schemaKeys(geminiVerbResponseSchema);
    expect(keys.has("minItems")).toBe(false);
    expect(keys.has("maxItems")).toBe(false);
  });
});
