export const AI_UNAVAILABLE_MESSAGE =
  "Não consegui gerar essa ficha agora. Tente de novo em instantes.";

export const INPUT_PROBLEM_MESSAGE =
  "Não entendi esse termo. Tente um infinitivo em espanhol, como hacer.";

const TECHNICAL_LEAK = /[{}]|gemini|models\/|stack|api[_-]?key|not_found|bad gateway|econnrefused/i;

export function sanitizePublicMessage(message: string, fallback: string): string {
  const trimmed = message.replace(/\s+/g, " ").trim();
  if (!trimmed || trimmed.length > 220 || TECHNICAL_LEAK.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}
