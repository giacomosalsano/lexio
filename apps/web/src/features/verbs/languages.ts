import { SHEET_LANGUAGE_IDS, type SheetLanguage } from "@lexio/shared";

export const LANGUAGE_LABEL: Record<SheetLanguage, string> = {
  es: "ES",
  pt: "PT",
  it: "IT",
  fr: "FR",
  en: "EN",
};

export const LANGUAGE_NAME: Record<SheetLanguage, string> = {
  es: "Spanish",
  pt: "Portuguese",
  it: "Italian",
  fr: "French",
  en: "English",
};

export function comparisonLanguages(learning: SheetLanguage): SheetLanguage[] {
  return SHEET_LANGUAGE_IDS.filter((language) => language !== learning);
}

export function isSheetLanguage(value: unknown): value is SheetLanguage {
  return typeof value === "string" && (SHEET_LANGUAGE_IDS as readonly string[]).includes(value);
}
