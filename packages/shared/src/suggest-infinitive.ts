import { isPlausibleSpanishInfinitive, normalizeInfinitive } from "./normalize";

export function cleanSuggestedInfinitive(value: string): string | undefined {
  const normalized = normalizeInfinitive(value);
  return isPlausibleSpanishInfinitive(normalized) ? normalized : undefined;
}

export function quotedInfinitives(message: string): string[] {
  const found: string[] = [];
  for (const match of message.matchAll(/[“"]([a-záéíóúüñ]{2,32})[”"]/giu)) {
    const candidate = cleanSuggestedInfinitive(match[1] ?? "");
    if (candidate && !found.includes(candidate)) found.push(candidate);
  }
  return found;
}

/** Last quoted Spanish infinitive in a rejection, such as the "jugar" in a note about "jogar". */
export function suggestedInfinitiveFromMessage(message: string): string | undefined {
  const found = quotedInfinitives(message);
  return found.at(-1);
}
