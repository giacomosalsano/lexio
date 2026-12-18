import { Type, type Schema } from "@google/genai";

const personRowSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    person: { type: Type.STRING, enum: ["1s", "2s", "3s", "1p", "2p", "3p"] },
    pronounEs: { type: Type.STRING },
    es: { type: Type.STRING },
    isIrregular: { type: Type.BOOLEAN },
    pt: { type: Type.STRING },
    it: { type: Type.STRING },
    fr: { type: Type.STRING },
    en: { type: Type.STRING },
  },
  required: ["person", "pronounEs", "es", "isIrregular", "pt", "it", "fr", "en"],
};

const tenseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    id: {
      type: Type.STRING,
      enum: [
        "present",
        "preterite",
        "imperfect",
        "future",
        "conditional",
        "subjunctive_present",
      ],
    },
    titleEs: { type: Type.STRING },
    subtitleEquivalence: { type: Type.STRING },
    // Length stays out of this schema. Nested minItems/maxItems make Gemini
    // reject the request (too many constraint states). Zod checks the counts.
    rows: { type: Type.ARRAY, items: personRowSchema },
  },
  required: ["id", "titleEs", "subtitleEquivalence", "rows"],
};

export const geminiSheetSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    infinitive: { type: Type.STRING },
    isIrregularVerb: { type: Type.BOOLEAN },
    verbGroup: { type: Type.STRING, enum: ["ar", "er", "ir"] },
    gerund: { type: Type.STRING },
    participle: { type: Type.STRING },
    translations: {
      type: Type.OBJECT,
      properties: {
        pt: { type: Type.STRING },
        it: { type: Type.STRING },
        fr: { type: Type.STRING },
        en: { type: Type.STRING },
      },
      required: ["pt", "it", "fr", "en"],
    },
    studyTip: { type: Type.STRING },
    tenses: { type: Type.ARRAY, items: tenseSchema },
  },
  required: [
    "infinitive",
    "isIrregularVerb",
    "verbGroup",
    "gerund",
    "participle",
    "translations",
    "studyTip",
    "tenses",
  ],
};

export const geminiVerbResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isSpanishVerb: {
      type: Type.BOOLEAN,
      description: "True only when the term is a Spanish verb infinitive.",
    },
    rejectionReason: {
      type: Type.STRING,
      description:
        "Short message in Brazilian Portuguese when isSpanishVerb is false. Quote the Spanish infinitive to look up. Empty when isSpanishVerb is true.",
    },
    suggestedInfinitive: {
      type: Type.STRING,
      description:
        "Spanish infinitive to look up instead, lowercase, no quotes. Empty when there is nothing to suggest.",
    },
    sheet: geminiSheetSchema,
  },
  required: ["isSpanishVerb", "rejectionReason", "suggestedInfinitive"],
};

export const geminiReviewResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    approved: {
      type: Type.BOOLEAN,
      description:
        "True only when every conjugated form and the study tip were already correct.",
    },
    reviewNote: {
      type: Type.STRING,
      description: "One short sentence on what changed, or No changes.",
    },
    sheet: geminiSheetSchema,
  },
  required: ["approved", "reviewNote", "sheet"],
};
