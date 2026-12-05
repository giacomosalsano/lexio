import { describe, expect, it } from "vitest";
import { isPlausibleSpanishInfinitive, normalizeInfinitive } from "@lexio/shared";

describe("normalizeInfinitive", () => {
  it("coloca em minúsculas e remove espaços extras", () => {
    expect(normalizeInfinitive("  Hacer  ")).toBe("hacer");
    expect(normalizeInfinitive("\n Tener \t")).toBe("tener");
    expect(normalizeInfinitive("  hacer   algo ")).toBe("hacer algo");
  });

  it("normaliza acentos e remove caracteres invisíveis", () => {
    expect(normalizeInfinitive("Oír")).toBe("oír");
    expect(normalizeInfinitive("Ha\u0301cer")).toBe("hácer");
    expect(normalizeInfinitive("ha\u200Bcer")).toBe("hacer");
    expect(normalizeInfinitive("\uFEFFir")).toBe("ir");
  });
});

describe("isPlausibleSpanishInfinitive", () => {
  it("aceita infinitivos com letras espanholas", () => {
    expect(isPlausibleSpanishInfinitive("ir")).toBe(true);
    expect(isPlausibleSpanishInfinitive("hacer")).toBe(true);
    expect(isPlausibleSpanishInfinitive("oír")).toBe(true);
    expect(isPlausibleSpanishInfinitive("tañer")).toBe(true);
    expect(isPlausibleSpanishInfinitive("argüir")).toBe(true);
  });

  it("rejeita vazio, símbolos, números e mais de uma palavra", () => {
    expect(isPlausibleSpanishInfinitive("")).toBe(false);
    expect(isPlausibleSpanishInfinitive("a")).toBe(false);
    expect(isPlausibleSpanishInfinitive("hacer!")).toBe(false);
    expect(isPlausibleSpanishInfinitive("123")).toBe(false);
    expect(isPlausibleSpanishInfinitive("hacer algo")).toBe(false);
  });
});
