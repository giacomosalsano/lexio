import { SEED_VERBS } from "@lexio/shared/seed";
import { describe, expect, it } from "vitest";
import {
  PRONOUNS,
  TENSE_CATALOG,
  TENSE_IDS,
  TENSE_TITLES,
  VerbSheetSchema,
  learnerFact,
  learnerTip,
  parseAiPayload,
  repairGluedForms,
  suggestedInfinitiveFromMessage,
  withCanonicalTenseLabels,
  type VerbSheet,
} from "@lexio/shared";

function cloneSheet(): VerbSheet {
  return structuredClone(SEED_VERBS[0]) as VerbSheet;
}

describe("VerbSheetSchema", () => {
  it("accepts the three seed verbs", () => {
    for (const verb of SEED_VERBS) {
      expect(VerbSheetSchema.parse(verb).infinitive).toBe(verb.infinitive);
      expect(learnerFact(verb, "it").gerund).not.toBe(verb.gerund);
      expect(learnerTip(verb, "it")).not.toBe(verb.studyTip);
      expect(learnerFact(verb, "es").gerund).toBe(verb.gerund);
      expect(verb.tenses).toHaveLength(6);
      for (const tense of verb.tenses) {
        expect(tense.rows).toHaveLength(6);
      }
    }
  });

  it("rejects the wrong number or order of tenses", () => {
    const sheet = cloneSheet();
    sheet.tenses = sheet.tenses.slice(0, 5);
    expect(VerbSheetSchema.safeParse(sheet).success).toBe(false);

    const swapped = cloneSheet();
    const first = swapped.tenses[0];
    const second = swapped.tenses[1];
    if (!first || !second) throw new Error("incomplete seed");
    swapped.tenses[0] = second;
    swapped.tenses[1] = first;
    expect(VerbSheetSchema.safeParse(swapped).success).toBe(false);
  });

  it("rejects a person out of order", () => {
    const sheet = cloneSheet();
    const present = sheet.tenses[0];
    const rowA = present?.rows[0];
    const rowB = present?.rows[1];
    if (!present || !rowA || !rowB) throw new Error("incomplete seed");
    present.rows[0] = rowB;
    present.rows[1] = rowA;
    expect(VerbSheetSchema.safeParse(sheet).success).toBe(false);
  });
});

describe("parseAiPayload", () => {
  it("drops the sheet when the word is not a verb", () => {
    const result = parseAiPayload({
      isSpanishVerb: false,
      rejectionReason: "Casa é um substantivo.",
      sheet: { junk: true },
    });
    expect(result).toEqual({
      ok: false,
      rejectionReason: "Casa é um substantivo.",
    });
  });

  it("canonicalizes titles and pronouns on a valid sheet", () => {
    const sheet = cloneSheet();
    const present = sheet.tenses[0];
    const firstRow = present?.rows[0];
    if (!present || !firstRow) throw new Error("incomplete seed");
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

  it("keeps each language's usual tense name and pronouns", () => {
    expect(TENSE_TITLES.conditional.es).toBe("Condicional simple");
    expect(TENSE_TITLES.conditional.pt).toBe("Condicional simples");
    expect(TENSE_TITLES.conditional.it).toBe("Condizionale semplice");
    expect(TENSE_TITLES.conditional.fr).toBe("Conditionnel présent");
    expect(TENSE_TITLES.future.it).toBe("Futuro semplice");
    expect(TENSE_TITLES.future.fr).toBe("Futur simple");
    expect(TENSE_CATALOG.conditional.titleEs).toBe(TENSE_TITLES.conditional.es);
    expect(PRONOUNS.pt["1s"]).toBe("eu");
    expect(PRONOUNS.pt["2s"]).toBe("tu");
    expect(PRONOUNS.pt["2p"]).toBe("vós");
    expect(PRONOUNS.es["2s"]).toBe("tú");
    expect(PRONOUNS.it["2p"]).toBe("voi");
    expect(PRONOUNS.fr["3p"]).toBe("ils/elles");
    expect(PRONOUNS.en["1s"]).toBe("I");
  });

  it("keeps a suggested Spanish infinitive when the term is rejected", () => {
    const result = parseAiPayload({
      isSpanishVerb: false,
      rejectionReason: 'Em espanhol, o verbo é "jugar".',
      suggestedInfinitive: "Jugar",
    });
    expect(result).toEqual({
      ok: false,
      rejectionReason: 'Em espanhol, o verbo é "jugar".',
      suggestion: "jugar",
    });
  });

  it("reads jugar from the jogar rejection", () => {
    const message =
      'O termo "jogar" é um verbo em português. Em espanhol, o equivalente correto para praticar um esporte ou jogo é o verbo "jugar".';
    expect(suggestedInfinitiveFromMessage(message)).toBe("jugar");
  });

  it("strips syllables glued onto a regular form and leaves the seeds untouched", () => {
    for (const verb of SEED_VERBS) {
      expect(repairGluedForms(verb)).toBe(verb);
      expect(withCanonicalTenseLabels(verb).tenses[0]?.rows[4]?.pt).toBe(verb.tenses[0]?.rows[4]?.pt);
    }

    const sheet = cloneSheet();
    sheet.translations.pt = "jogar";
    const present = sheet.tenses[0];
    const vosotros = present?.rows[4];
    if (!present || !vosotros) throw new Error("incomplete seed");
    present.rows[4] = { ...vosotros, pt: "jogaistrides" };

    const repaired = repairGluedForms(sheet);
    expect(repaired.tenses[0]?.rows[4]?.pt).toBe("jogais");
    expect(repaired.tenses[0]?.rows[0]?.es).toBe("hago");
  });

  it("fails when a valid verb is marked without a complete sheet", () => {
    expect(() =>
      parseAiPayload({
        isSpanishVerb: true,
        rejectionReason: "",
        sheet: { infinitive: "comer" },
      }),
    ).toThrow();
  });
});
