import { z } from "zod";
import { repairGluedForms } from "./repair-forms";
import { cleanSuggestedInfinitive } from "./suggest-infinitive";

export const PERSON_IDS = ["1s", "2s", "3s", "1p", "2p", "3p"] as const;
export const TENSE_IDS = [
  "present",
  "preterite",
  "imperfect",
  "future",
  "conditional",
  "subjunctive_present",
] as const;
export const VERB_GROUPS = ["ar", "er", "ir"] as const;
export const COMPARE_LANGUAGE_IDS = ["pt", "it", "fr", "en"] as const;
export const SHEET_LANGUAGE_IDS = ["es", "pt", "it", "fr", "en"] as const;
export const VERB_SOURCES = ["redis", "postgres", "ai"] as const;

export const PersonIdSchema = z.enum(PERSON_IDS);
export const TenseIdSchema = z.enum(TENSE_IDS);
export const VerbGroupSchema = z.enum(VERB_GROUPS);
export const CompareLanguageSchema = z.enum(COMPARE_LANGUAGE_IDS);
export const VerbSourceSchema = z.enum(VERB_SOURCES);

export const PRONOUNS: Record<SheetLanguage, Record<PersonId, string>> = {
  es: {
    "1s": "yo",
    "2s": "tú",
    "3s": "él/ella",
    "1p": "nosotros",
    "2p": "vosotros",
    "3p": "ellos/ellas",
  },
  pt: {
    "1s": "eu",
    "2s": "tu",
    "3s": "ele/ela",
    "1p": "nós",
    "2p": "vós",
    "3p": "eles/elas",
  },
  it: {
    "1s": "io",
    "2s": "tu",
    "3s": "lui/lei",
    "1p": "noi",
    "2p": "voi",
    "3p": "loro",
  },
  fr: {
    "1s": "je",
    "2s": "tu",
    "3s": "il/elle",
    "1p": "nous",
    "2p": "vous",
    "3p": "ils/elles",
  },
  en: {
    "1s": "I",
    "2s": "you",
    "3s": "he/she",
    "1p": "we",
    "2p": "you",
    "3p": "they",
  },
};

export const SPANISH_PRONOUNS: Record<PersonId, string> = PRONOUNS.es;

export const TENSE_TITLES: Record<TenseId, Record<SheetLanguage, string>> = {
  present: {
    es: "Presente de indicativo",
    pt: "Presente do indicativo",
    it: "Presente indicativo",
    fr: "Présent de l'indicatif",
    en: "Present indicative",
  },
  preterite: {
    es: "Pretérito indefinido",
    pt: "Pretérito perfeito",
    it: "Passato prossimo",
    fr: "Passé composé",
    en: "Simple past",
  },
  imperfect: {
    es: "Pretérito imperfecto",
    pt: "Pretérito imperfeito",
    it: "Imperfetto",
    fr: "Imparfait",
    en: "Imperfect",
  },
  future: {
    es: "Futuro simple",
    pt: "Futuro do presente",
    it: "Futuro semplice",
    fr: "Futur simple",
    en: "Simple future",
  },
  conditional: {
    es: "Condicional simple",
    pt: "Condicional simples",
    it: "Condizionale semplice",
    fr: "Conditionnel présent",
    en: "Conditional",
  },
  subjunctive_present: {
    es: "Presente de subjuntivo",
    pt: "Presente do subjuntivo",
    it: "Congiuntivo presente",
    fr: "Subjonctif présent",
    en: "Present subjunctive",
  },
};

export const TENSE_CATALOG: Record<
  TenseId,
  { titleEs: string; subtitleEquivalence: string }
> = {
  present: {
    titleEs: TENSE_TITLES.present.es,
    subtitleEquivalence: "Presente · Presente / Presente / Present",
  },
  preterite: {
    titleEs: TENSE_TITLES.preterite.es,
    subtitleEquivalence: "Perfeito · Passato prossimo / Passé composé",
  },
  imperfect: {
    titleEs: TENSE_TITLES.imperfect.es,
    subtitleEquivalence: "Imperfeito · Imperfetto / Imparfait",
  },
  future: {
    titleEs: TENSE_TITLES.future.es,
    subtitleEquivalence: "Futuro · Futuro semplice / Futur simple",
  },
  conditional: {
    titleEs: TENSE_TITLES.conditional.es,
    subtitleEquivalence: "Condicional · Condizionale / Conditionnel",
  },
  subjunctive_present: {
    titleEs: TENSE_TITLES.subjunctive_present.es,
    subtitleEquivalence: "Subjuntivo · Congiuntivo / Subjonctif",
  },
};

const word = (max: number) => z.string().trim().min(1).max(max);

export const TranslationsSchema = z.object({
  pt: word(80),
  it: word(80),
  fr: word(80),
  en: word(80),
});

const tip = z.string().trim().min(10).max(400);

export const LanguageFactSchema = z.object({
  isIrregular: z.boolean(),
  group: z.string().trim().max(16),
  gerund: word(48),
  participle: word(48),
});

export const LanguageFactsSchema = z.object({
  es: LanguageFactSchema,
  pt: LanguageFactSchema,
  it: LanguageFactSchema,
  fr: LanguageFactSchema,
  en: LanguageFactSchema,
});

export const StudyTipsSchema = z.object({
  es: tip,
  pt: tip,
  it: tip,
  fr: tip,
  en: tip,
});

export const PersonRowSchema = z.object({
  person: PersonIdSchema,
  pronounEs: word(24),
  es: word(80),
  isIrregular: z.boolean(),
  pt: word(80),
  it: word(80),
  fr: word(80),
  en: word(80),
});

export const TenseBlockSchema = z.object({
  id: TenseIdSchema,
  titleEs: word(80),
  subtitleEquivalence: word(140),
  rows: z.array(PersonRowSchema).length(6),
});

export const VerbSheetSchema = z
  .object({
    infinitive: z
      .string()
      .trim()
      .min(2)
      .max(32)
      .regex(/^[a-záéíóúüñ]+$/u, "Infinitive contains invalid characters"),
    isIrregularVerb: z.boolean(),
    verbGroup: VerbGroupSchema,
    gerund: word(48),
    participle: word(48),
    translations: TranslationsSchema,
    studyTip: z.string().trim().min(10).max(400),
    facts: LanguageFactsSchema.optional(),
    studyTips: StudyTipsSchema.optional(),
    tenses: z.array(TenseBlockSchema).length(6),
  })
  .superRefine((sheet, ctx) => {
    sheet.tenses.forEach((tense, tenseIndex) => {
      const expectedTense = TENSE_IDS[tenseIndex];
      if (tense.id !== expectedTense) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Tense at index ${tenseIndex} must be ${expectedTense}`,
          path: ["tenses", tenseIndex, "id"],
        });
      }
      tense.rows.forEach((row, rowIndex) => {
        const expectedPerson = PERSON_IDS[rowIndex];
        if (row.person !== expectedPerson) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Person at index ${rowIndex} must be ${expectedPerson}`,
            path: ["tenses", tenseIndex, "rows", rowIndex, "person"],
          });
        }
      });
    });
  });

export const AiEnvelopeSchema = z.object({
  isSpanishVerb: z.boolean(),
  rejectionReason: z.string().max(500).optional().default(""),
  suggestedInfinitive: z.string().max(40).optional().default(""),
  sheet: z.unknown().optional(),
});

export const VerbSummarySchema = z.object({
  infinitive: z.string(),
  isIrregularVerb: z.boolean(),
  verbGroup: VerbGroupSchema,
  translations: TranslationsSchema,
  updatedAt: z.string(),
});

export const VerbListResponseSchema = z.object({
  verbs: z.array(VerbSummarySchema),
});

export const VerbSheetResponseSchema = z.object({
  source: VerbSourceSchema,
  sheet: VerbSheetSchema,
});

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    suggestion: z.string().optional(),
  }),
});

export const DeletedVerbResponseSchema = z.object({
  deleted: z.literal(true),
});

export type PersonId = z.infer<typeof PersonIdSchema>;
export type TenseId = z.infer<typeof TenseIdSchema>;
export type VerbGroup = z.infer<typeof VerbGroupSchema>;
export type CompareLanguage = z.infer<typeof CompareLanguageSchema>;
export type SheetLanguage = (typeof SHEET_LANGUAGE_IDS)[number];
export type VerbSource = z.infer<typeof VerbSourceSchema>;
export type PersonRow = z.infer<typeof PersonRowSchema>;
export type TenseBlock = z.infer<typeof TenseBlockSchema>;
export type VerbSheet = z.infer<typeof VerbSheetSchema>;
export type LanguageFact = z.infer<typeof LanguageFactSchema>;

export function learnerFact(sheet: VerbSheet, language: SheetLanguage): LanguageFact {
  const stored = sheet.facts?.[language];
  if (stored) return stored;
  return {
    isIrregular: sheet.isIrregularVerb,
    group: language === "en" ? "" : `-${sheet.verbGroup}`,
    gerund: sheet.gerund,
    participle: sheet.participle,
  };
}

export function learnerTip(sheet: VerbSheet, language: SheetLanguage): string {
  return sheet.studyTips?.[language] ?? sheet.studyTip;
}
export type VerbSummary = z.infer<typeof VerbSummarySchema>;
export type VerbSheetResponse = z.infer<typeof VerbSheetResponseSchema>;
export type VerbListResponse = z.infer<typeof VerbListResponseSchema>;

export function withCanonicalTenseLabels(sheet: VerbSheet): VerbSheet {
  const byId = new Map(sheet.tenses.map((tense) => [tense.id, tense]));
  const tenses = TENSE_IDS.map((id) => {
    const tense = byId.get(id);
    if (!tense) {
      throw new Error(`Missing tense: ${id}`);
    }
    const meta = TENSE_CATALOG[id];
    const rowsByPerson = new Map(tense.rows.map((row) => [row.person, row]));
    const rows = PERSON_IDS.map((person) => {
      const row = rowsByPerson.get(person);
      if (!row) {
        throw new Error(`Missing person: ${person}`);
      }
      return { ...row, pronounEs: SPANISH_PRONOUNS[person] };
    });
    return {
      ...tense,
      titleEs: meta.titleEs,
      subtitleEquivalence: meta.subtitleEquivalence,
      rows,
    };
  });
  return repairGluedForms({ ...sheet, tenses });
}

export function parseAiPayload(
  input: unknown,
):
  | { ok: true; sheet: VerbSheet }
  | { ok: false; rejectionReason: string; suggestion?: string } {
  const envelope = AiEnvelopeSchema.parse(input);
  if (!envelope.isSpanishVerb) {
    const suggestion = cleanSuggestedInfinitive(envelope.suggestedInfinitive);
    return {
      ok: false,
      rejectionReason:
        envelope.rejectionReason.trim() ||
        "That word is not a Spanish verb.",
      ...(suggestion ? { suggestion } : {}),
    };
  }
  const sheet = withCanonicalTenseLabels(VerbSheetSchema.parse(envelope.sheet));
  return { ok: true, sheet };
}
