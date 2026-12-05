import { describe, expect, it } from "vitest";
import { isPlausibleSpanishInfinitive, normalizeInfinitive } from "@lexio/shared";

describe("normalizeInfinitive", () => {
  it("lowercases and collapses extra spaces", () => {
    expect(normalizeInfinitive("  Hacer  ")).toBe("hacer");
    expect(normalizeInfinitive("\n Tener \t")).toBe("tener");
    expect(normalizeInfinitive("  hacer   algo ")).toBe("hacer algo");
  });

  it("normalizes accents and strips invisible characters", () => {
    expect(normalizeInfinitive("Oír")).toBe("oír");
    expect(normalizeInfinitive("Ha\u0301cer")).toBe("hácer");
    expect(normalizeInfinitive("ha\u200Bcer")).toBe("hacer");
    expect(normalizeInfinitive("\uFEFFir")).toBe("ir");
  });
});

describe("isPlausibleSpanishInfinitive", () => {
  it("accepts infinitives with Spanish letters", () => {
    expect(isPlausibleSpanishInfinitive("ir")).toBe(true);
    expect(isPlausibleSpanishInfinitive("hacer")).toBe(true);
    expect(isPlausibleSpanishInfinitive("oír")).toBe(true);
    expect(isPlausibleSpanishInfinitive("tañer")).toBe(true);
    expect(isPlausibleSpanishInfinitive("argüir")).toBe(true);
  });

  it("rejects empty input, symbols, digits, and more than one word", () => {
    expect(isPlausibleSpanishInfinitive("")).toBe(false);
    expect(isPlausibleSpanishInfinitive("a")).toBe(false);
    expect(isPlausibleSpanishInfinitive("hacer!")).toBe(false);
    expect(isPlausibleSpanishInfinitive("123")).toBe(false);
    expect(isPlausibleSpanishInfinitive("hacer algo")).toBe(false);
  });
});
