const INVISIBLE = /[\u200B-\u200D\uFEFF]/g;
const INFINITIVE_PATTERN = /^[a-záéíóúüñ]{2,32}$/u;

export function normalizeInfinitive(input: string): string {
  return input
    .replace(INVISIBLE, "")
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function isPlausibleSpanishInfinitive(value: string): boolean {
  return INFINITIVE_PATTERN.test(value);
}
