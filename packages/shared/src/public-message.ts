export const AI_UNAVAILABLE_MESSAGE =
  "I could not build this sheet right now. Try again in a moment.";

export const INPUT_PROBLEM_MESSAGE =
  "I did not understand that term. Try a Spanish infinitive, such as hacer.";

const TECHNICAL_LEAK = /[{}]|gemini|models\/|stack|api[_-]?key|not_found|bad gateway|econnrefused/i;

export function sanitizePublicMessage(message: string, fallback: string): string {
  const trimmed = message.replace(/\s+/g, " ").trim();
  if (!trimmed || trimmed.length > 220 || TECHNICAL_LEAK.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
