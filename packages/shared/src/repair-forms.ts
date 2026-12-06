import { normalizeInfinitive } from "./normalize";
import type { PersonId, TenseId, VerbSheet } from "./verb";

type RomanceLanguage = "es" | "pt" | "it" | "fr";
type Six = readonly [string, string, string, string, string, string];

const PERSON_INDEX: Record<PersonId, number> = {
  "1s": 0,
  "2s": 1,
  "3s": 2,
  "1p": 3,
  "2p": 4,
  "3p": 5,
};

const ES_AR: Partial<Record<TenseId, Six>> = {
  present: ["o", "as", "a", "amos", "áis", "an"],
  preterite: ["é", "aste", "ó", "amos", "asteis", "aron"],
  imperfect: ["aba", "abas", "aba", "ábamos", "abais", "aban"],
  subjunctive_present: ["e", "es", "e", "emos", "éis", "en"],
};
const ES_ER: Partial<Record<TenseId, Six>> = {
  present: ["o", "es", "e", "emos", "éis", "en"],
  preterite: ["í", "iste", "ió", "imos", "isteis", "ieron"],
  imperfect: ["ía", "ías", "ía", "íamos", "íais", "ían"],
  subjunctive_present: ["a", "as", "a", "amos", "áis", "an"],
};
const ES_IR: Partial<Record<TenseId, Six>> = {
  ...ES_ER,
  present: ["o", "es", "e", "imos", "ís", "en"],
};

const PT_AR: Partial<Record<TenseId, Six>> = {
  present: ["o", "as", "a", "amos", "ais", "am"],
  preterite: ["ei", "aste", "ou", "amos", "astes", "aram"],
  imperfect: ["ava", "avas", "ava", "ávamos", "áveis", "avam"],
  subjunctive_present: ["e", "es", "e", "emos", "eis", "em"],
};
const PT_ER: Partial<Record<TenseId, Six>> = {
  present: ["o", "es", "e", "emos", "eis", "em"],
  preterite: ["i", "este", "eu", "emos", "estes", "eram"],
  imperfect: ["ia", "ias", "ia", "íamos", "íeis", "iam"],
  subjunctive_present: ["a", "as", "a", "amos", "ais", "am"],
};
const PT_IR: Partial<Record<TenseId, Six>> = {
  ...PT_ER,
  present: ["o", "es", "e", "imos", "is", "em"],
  preterite: ["i", "iste", "iu", "imos", "istes", "iram"],
};

const IT_ARE: Partial<Record<TenseId, Six>> = {
  present: ["o", "i", "a", "iamo", "ate", "ano"],
  imperfect: ["avo", "avi", "ava", "avamo", "avate", "avano"],
  future: ["erò", "erai", "erà", "eremo", "erete", "eranno"],
  conditional: ["erei", "eresti", "erebbe", "eremmo", "ereste", "erebbero"],
  subjunctive_present: ["i", "i", "i", "iamo", "iate", "ino"],
};
const IT_ERE: Partial<Record<TenseId, Six>> = {
  present: ["o", "i", "e", "iamo", "ete", "ono"],
  imperfect: ["evo", "evi", "eva", "evamo", "evate", "evano"],
  future: ["erò", "erai", "erà", "eremo", "erete", "eranno"],
  conditional: ["erei", "eresti", "erebbe", "eremmo", "ereste", "erebbero"],
  subjunctive_present: ["a", "a", "a", "iamo", "iate", "ano"],
};
const IT_IRE: Partial<Record<TenseId, Six>> = {
  present: ["o", "i", "e", "iamo", "ite", "ono"],
  imperfect: ["ivo", "ivi", "iva", "ivamo", "ivate", "ivano"],
  future: ["irò", "irai", "irà", "iremo", "irete", "iranno"],
  conditional: ["irei", "iresti", "irebbe", "iremmo", "ireste", "irebbero"],
  subjunctive_present: ["a", "a", "a", "iamo", "iate", "ano"],
};

const FR_ER: Partial<Record<TenseId, Six>> = {
  present: ["e", "es", "e", "ons", "ez", "ent"],
  imperfect: ["ais", "ais", "ait", "ions", "iez", "aient"],
  subjunctive_present: ["e", "es", "e", "ions", "iez", "ent"],
};

const INFINITIVE_ENDINGS: Six = ["ei", "ás", "á", "emos", "eis", "ão"];
const PT_CONDITIONAL: Six = ["ia", "ias", "ia", "íamos", "íeis", "iam"];
const ES_FUTURE: Six = ["é", "ás", "á", "emos", "éis", "án"];
const ES_CONDITIONAL: Six = ["ía", "ías", "ía", "íamos", "íais", "ían"];
const FR_FROM_INFINITIVE: Partial<Record<TenseId, Six>> = {
  future: ["ai", "as", "a", "ons", "ez", "ont"],
  conditional: ["ais", "ais", "ait", "ions", "iez", "aient"],
};

const GLUED_EXTRA = /^[a-z]{4,}$/;

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

function bareInfinitive(value: string, groups: readonly string[]): string | null {
  const normalized = normalizeInfinitive(value).replace(/-/g, "");
  if (!normalized || normalized.includes(" ") || normalized.includes("/")) return null;
  const withoutReflexive =
    normalized.endsWith("se") && groups.some((group) => normalized.slice(0, -2).endsWith(group))
      ? normalized.slice(0, -2)
      : normalized;
  return groups.some((group) => withoutReflexive.endsWith(group)) ? withoutReflexive : null;
}

function stemOf(infinitive: string, groupLength: number): string | null {
  const stem = infinitive.slice(0, -groupLength);
  return stem.length >= 2 ? stem : null;
}

function expectedForm(
  infinitive: string,
  tense: TenseId,
  person: PersonId,
  groupEndings: Partial<Record<TenseId, Six>>,
  groupLength: number,
  onInfinitive: Partial<Record<TenseId, Six>>,
): string | null {
  const index = PERSON_INDEX[person];
  const attached = onInfinitive[tense];
  if (attached) return `${infinitive}${attached[index]}`;
  const endings = groupEndings[tense];
  const stem = stemOf(infinitive, groupLength);
  if (!endings || !stem) return null;
  return `${stem}${endings[index]}`;
}

function expectedRomanceForm(
  language: RomanceLanguage,
  infinitive: string,
  tense: TenseId,
  person: PersonId,
): string | null {
  if (language === "es") {
    const bare = bareInfinitive(infinitive, ["ar", "er", "ir"]);
    if (!bare) return null;
    const group = bare.endsWith("ar") ? ES_AR : bare.endsWith("er") ? ES_ER : ES_IR;
    const length = 2;
    const onInfinitive: Partial<Record<TenseId, Six>> = {
      future: ES_FUTURE,
      conditional: ES_CONDITIONAL,
    };
    return expectedForm(bare, tense, person, group, length, onInfinitive);
  }

  if (language === "pt") {
    const bare = bareInfinitive(infinitive, ["ar", "er", "ir"]);
    if (!bare) return null;
    const group = bare.endsWith("ar") ? PT_AR : bare.endsWith("er") ? PT_ER : PT_IR;
    const onInfinitive: Partial<Record<TenseId, Six>> = {
      future: INFINITIVE_ENDINGS,
      conditional: PT_CONDITIONAL,
    };
    return expectedForm(bare, tense, person, group, 2, onInfinitive);
  }

  if (language === "it") {
    const bare = bareInfinitive(infinitive, ["are", "ere", "ire"]);
    if (!bare) return null;
    const group = bare.endsWith("are") ? IT_ARE : bare.endsWith("ere") ? IT_ERE : IT_IRE;
    const length = 3;
    return expectedForm(bare, tense, person, group, length, {});
  }

  const bare = bareInfinitive(infinitive, ["er"]);
  if (!bare) return null;
  return expectedForm(bare, tense, person, FR_ER, 2, FR_FROM_INFINITIVE);
}

function stripGluedSuffix(actual: string, expected: string): string {
  const foldedActual = fold(actual.trim());
  const foldedExpected = fold(expected);
  if (!foldedExpected || !foldedActual.startsWith(foldedExpected)) return actual;
  const extra = foldedActual.slice(foldedExpected.length);
  return GLUED_EXTRA.test(extra) ? expected : actual;
}

/**
 * Drops letters glued onto a regular form ("jogais" + "trides").
 * A form that merely differs from the regular paradigm is left alone.
 */
export function repairGluedForms(sheet: VerbSheet): VerbSheet {
  const infinitives: Record<RomanceLanguage, string> = {
    es: sheet.infinitive,
    pt: sheet.translations.pt,
    it: sheet.translations.it,
    fr: sheet.translations.fr,
  };
  let changed = false;
  const tenses = sheet.tenses.map((tense) => {
    let tenseChanged = false;
    const rows = tense.rows.map((row) => {
      let next = row;
      for (const language of ["es", "pt", "it", "fr"] as const) {
        const expected = expectedRomanceForm(language, infinitives[language], tense.id, row.person);
        if (!expected) continue;
        const repaired = stripGluedSuffix(next[language], expected);
        if (repaired === next[language]) continue;
        tenseChanged = true;
        next = { ...next, [language]: repaired };
      }
      return next;
    });
    if (!tenseChanged) return tense;
    changed = true;
    return { ...tense, rows };
  });
  return changed ? { ...sheet, tenses } : sheet;
}
