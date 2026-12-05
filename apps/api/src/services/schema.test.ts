import { SEED_VERBS } from "@lexio/shared/seed";
import { describe, expect, it } from "vitest";
import {
  TENSE_CATALOG,
  TENSE_IDS,
  VerbSheetSchema,
  parseAiPayload,
  type VerbSheet,
} from "@lexio/shared";

function cloneSheet(): VerbSheet {
  return structuredClone(SEED_VERBS[0]) as VerbSheet;
}

describe("VerbSheetSchema", () => {
  it("aceita os três verbos do seed", () => {
    for (const verb of SEED_VERBS) {
      expect(VerbSheetSchema.parse(verb).infinitive).toBe(verb.infinitive);
      expect(verb.tenses).toHaveLength(6);
      for (const tense of verb.tenses) {
        expect(tense.rows).toHaveLength(6);
      }
    }
  });

  it("rejeita quantidade ou ordem errada de tempos", () => {
    const sheet = cloneSheet();
    sheet.tenses = sheet.tenses.slice(0, 5);
    expect(VerbSheetSchema.safeParse(sheet).success).toBe(false);

    const swapped = cloneSheet();
    const first = swapped.tenses[0];
    const second = swapped.tenses[1];
    if (!first || !second) throw new Error("seed incompleto");
    swapped.tenses[0] = second;
    swapped.tenses[1] = first;
    expect(VerbSheetSchema.safeParse(swapped).success).toBe(false);
  });

  it("rejeita pessoa fora de ordem", () => {
    const sheet = cloneSheet();
    const present = sheet.tenses[0];
    const rowA = present?.rows[0];
    const rowB = present?.rows[1];
    if (!present || !rowA || !rowB) throw new Error("seed incompleto");
    present.rows[0] = rowB;
    present.rows[1] = rowA;
    expect(VerbSheetSchema.safeParse(sheet).success).toBe(false);
  });
});

describe("parseAiPayload", () => {
  it("descarta a ficha quando a palavra não é verbo", () => {
    const result = parseAiPayload({
      isSpanishVerb: false,
      rejectionReason: "Casa é um substantivo.",
      sheet: { lixo: true },
    });
    expect(result).toEqual({
      ok: false,
      rejectionReason: "Casa é um substantivo.",
    });
  });

  it("canoniza títulos e pronomes de uma ficha válida", () => {
    const sheet = cloneSheet();
    const present = sheet.tenses[0];
    const firstRow = present?.rows[0];
    if (!present || !firstRow) throw new Error("seed incompleto");
    present.titleEs = "Presente";
    firstRow.pronounEs = "YO";

    const result = parseAiPayload({
      isSpanishVerb: true,
      rejectionReason: "",
      sheet,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sheet.tenses.map((tense) => tense.id)).toEqual([...TENSE_IDS]);
    expect(result.sheet.tenses[0]?.titleEs).toBe(TENSE_CATALOG.present.titleEs);
    expect(result.sheet.tenses[0]?.rows[0]?.pronounEs).toBe("yo");
  });

  it("falha quando marca verbo válido sem uma ficha completa", () => {
    expect(() =>
      parseAiPayload({
        isSpanishVerb: true,
        rejectionReason: "",
        sheet: { infinitive: "comer" },
      }),
    ).toThrow();
  });
});
