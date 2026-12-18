import { SEED_VERBS } from "@lexio/shared/seed";
import type { VerbSheet } from "@lexio/shared";
import { ThinkingLevel } from "@google/genai";
import { describe, expect, it, vi } from "vitest";
import { GeminiConjugationProvider, thinkingConfigForModel } from "./gemini-provider";
import { geminiReviewResponseSchema, geminiVerbResponseSchema } from "./gemini-schema";
import { applyReview } from "./gemini-review";

function hacer(): VerbSheet {
  const sheet = SEED_VERBS[0];
  if (!sheet) throw new Error("missing seed");
  return structuredClone(sheet);
}

function envelope(sheet: VerbSheet) {
  return {
    isSpanishVerb: true,
    rejectionReason: "",
    suggestedInfinitive: "",
    sheet,
  };
}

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

describe("gemini response schemas", () => {
  it("omits nested array length limits that Gemini cannot serve", () => {
    for (const schema of [geminiVerbResponseSchema, geminiReviewResponseSchema]) {
      const keys = schemaKeys(schema);
      expect(keys.has("minItems")).toBe(false);
      expect(keys.has("maxItems")).toBe(false);
    }
  });
});

describe("applyReview", () => {
  it("keeps a corrected form and aligns the irregular flag with the rows", () => {
    const original = hacer();
    const corrected = hacer();
    corrected.participle = "hecho";
    corrected.isIrregularVerb = false;
    corrected.studyTip = "Hacer troca o radical (hag-, hic-), ao contrário de fazer. O passado cotidiano em italiano é composto: ho fatto.";

    const sheet = applyReview(original, {
      approved: false,
      reviewNote: "Rewrote the tip.",
      sheet: corrected,
    });

    expect(sheet.infinitive).toBe("hacer");
    expect(sheet.participle).toBe("hecho");
    expect(sheet.studyTip).toBe(corrected.studyTip);
    expect(sheet.isIrregularVerb).toBe(true);
  });

  it("rejects a review that swaps the infinitive", () => {
    const swapped = hacer();
    swapped.infinitive = "tener";
    expect(() =>
      applyReview(hacer(), { approved: false, reviewNote: "Wrong verb.", sheet: swapped }),
    ).toThrowError(expect.objectContaining({ code: "AI_REVIEW" }));
  });
});

describe("GeminiConjugationProvider review pass", () => {
  it("returns the reviewed sheet and does not keep an unchecked draft", async () => {
    const draft = hacer();
    draft.participle = "hacido";
    const reviewed = hacer();
    reviewed.studyTip =
      "Hacer troca o radical (hag-, hic-), ao contrário de fazer. O passado cotidiano em italiano é composto: ho fatto.";
    const complete = vi
      .fn()
      .mockResolvedValueOnce(JSON.stringify(envelope(draft)))
      .mockResolvedValueOnce(
        JSON.stringify({ approved: false, reviewNote: "Fixed the participle and the tip.", sheet: reviewed }),
      );
    const provider = new GeminiConjugationProvider("test-key", "gemini-3.5-flash-lite", complete);

    const sheet = await provider.conjugate("hacer");

    expect(complete).toHaveBeenCalledTimes(2);
    expect(complete.mock.calls[1]?.[0]).toMatchObject({ temperature: 0.1 });
    expect(String(complete.mock.calls[1]?.[0].systemInstruction)).toContain("study tip");
    expect(sheet.participle).toBe("hecho");
    expect(sheet.studyTip).toBe(reviewed.studyTip);
  });

  it("does not return the draft when the review names another infinitive", async () => {
    const swapped = hacer();
    swapped.infinitive = "tener";
    const complete = vi
      .fn()
      .mockResolvedValueOnce(JSON.stringify(envelope(hacer())))
      .mockResolvedValueOnce(JSON.stringify({ approved: false, reviewNote: "Wrong verb.", sheet: swapped }));
    const provider = new GeminiConjugationProvider("test-key", "gemini-3.5-flash-lite", complete);

    await expect(provider.conjugate("hacer")).rejects.toMatchObject({ code: "AI_REVIEW" });
  });

  it("does not return the draft when the review call fails", async () => {
    const complete = vi
      .fn()
      .mockResolvedValueOnce(JSON.stringify(envelope(hacer())))
      .mockRejectedValueOnce(new Error("review upstream"));
    const provider = new GeminiConjugationProvider("test-key", "gemini-3.5-flash-lite", complete);

    await expect(provider.conjugate("hacer")).rejects.toMatchObject({ code: "AI_REVIEW" });
  });

  it("does not ask for a review when the term is not a verb", async () => {
    const complete = vi.fn().mockResolvedValueOnce(
      JSON.stringify({
        isSpanishVerb: false,
        rejectionReason: "Casa is not a verb.",
        suggestedInfinitive: "",
      }),
    );
    const provider = new GeminiConjugationProvider("test-key", "gemini-3.5-flash-lite", complete);

    await expect(provider.conjugate("casa")).rejects.toMatchObject({ code: "NOT_A_VERB" });
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("refuses to generate when no key is configured", async () => {
    const provider = new GeminiConjugationProvider("", "gemini-3.5-flash-lite");
    await expect(provider.conjugate("hacer")).rejects.toMatchObject({ code: "AI_NOT_CONFIGURED" });
  });
});
