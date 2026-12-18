import { PERSON_IDS, PRONOUNS, type PersonId, type SheetLanguage } from "@lexio/shared";

const SHORT: Record<SheetLanguage, Record<PersonId, string>> = {
  es: { "1s": "yo", "2s": "tú", "3s": "él", "1p": "n.", "2p": "v.", "3p": "e." },
  pt: { "1s": "eu", "2s": "tu", "3s": "el", "1p": "n.", "2p": "v.", "3p": "e." },
  it: { "1s": "io", "2s": "tu", "3s": "lui", "1p": "n.", "2p": "v.", "3p": "l." },
  fr: { "1s": "je", "2s": "tu", "3s": "il", "1p": "n.", "2p": "v.", "3p": "i." },
  en: { "1s": "I", "2s": "you", "3s": "he", "1p": "we", "2p": "you", "3p": "th." },
};

export function shortPronoun(language: SheetLanguage, person: PersonId): string {
  return SHORT[language][person];
}

export function pronounEntries(language: SheetLanguage): { person: PersonId; short: string; full: string }[] {
  return PERSON_IDS.map((person) => ({
    person,
    short: SHORT[language][person],
    full: PRONOUNS[language][person],
  }));
}
