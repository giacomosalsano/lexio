import { PERSON_IDS, PRONOUNS, type PersonId, type SheetLanguage } from "@lexio/shared";

const SHORT: Record<SheetLanguage, Record<PersonId, string>> = {
  es: { "1s": "yo", "2s": "tú", "3s": "él", "1p": "nos.", "2p": "vos.", "3p": "ellos" },
  pt: { "1s": "eu", "2s": "tu", "3s": "ele", "1p": "nós", "2p": "vós", "3p": "eles" },
  it: { "1s": "io", "2s": "tu", "3s": "lui", "1p": "noi", "2p": "voi", "3p": "loro" },
  fr: { "1s": "je", "2s": "tu", "3s": "il", "1p": "nous", "2p": "vous", "3p": "ils" },
  en: { "1s": "I", "2s": "you", "3s": "he", "1p": "we", "2p": "you", "3p": "they" },
};

export function shortPronoun(language: SheetLanguage, person: PersonId): string {
  return SHORT[language][person];
}

export function pronounLegend(language: SheetLanguage): string {
  const pairs = PERSON_IDS.flatMap((person) => {
    const full = PRONOUNS[language][person];
    const short = SHORT[language][person];
    return short === full ? [] : [`${short} = ${full}`];
  });
  return pairs.join(" · ");
}
