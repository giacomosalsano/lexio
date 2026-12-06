import {
  AI_UNAVAILABLE_MESSAGE,
  ApiErrorSchema,
  DeletedVerbResponseSchema,
  INPUT_PROBLEM_MESSAGE,
  VerbListResponseSchema,
  VerbSheetResponseSchema,
  isPlausibleSpanishInfinitive,
  normalizeInfinitive,
  sanitizePublicMessage,
  quotedInfinitives,
  type VerbSheetResponse,
  type VerbSummary,
} from "@lexio/shared";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly suggestion?: string;

  constructor(status: number, message: string, code: string, suggestion?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.suggestion = suggestion;
  }
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function ensureOk(response: Response, body: unknown): Promise<void> {
  if (response.ok) return;
  const parsed = ApiErrorSchema.safeParse(body);
  if (parsed.success) {
    throw new ApiRequestError(
      response.status,
      parsed.data.error.message,
      parsed.data.error.code,
      parsed.data.error.suggestion,
    );
  }
  throw new ApiRequestError(response.status, AI_UNAVAILABLE_MESSAGE, "NETWORK");
}

export function suggestionFromUnknown(error: unknown, current: string): string | undefined {
  if (!(error instanceof ApiRequestError)) return undefined;
  const fromField = normalizeInfinitive(error.suggestion ?? "");
  if (isPlausibleSpanishInfinitive(fromField) && fromField !== current) return fromField;
  const quoted = quotedInfinitives(error.message).filter((infinitive) => infinitive !== current);
  return quoted.at(-1);
}

export function messageFromUnknown(error: unknown, fallback = AI_UNAVAILABLE_MESSAGE): string {
  if (error instanceof ApiRequestError) {
    const safeFallback = error.status === 422 || error.status === 400 ? INPUT_PROBLEM_MESSAGE : fallback;
    return sanitizePublicMessage(error.message, safeFallback);
  }
  return fallback;
}

export async function fetchVerb(infinitive: string, signal?: AbortSignal): Promise<VerbSheetResponse> {
  const response = await fetch(`${API_URL}/api/verbs/${encodeURIComponent(infinitive)}`, { signal });
  const body = await parseBody(response);
  await ensureOk(response, body);
  return VerbSheetResponseSchema.parse(body);
}

export async function fetchVerbList(signal?: AbortSignal): Promise<VerbSummary[]> {
  const response = await fetch(`${API_URL}/api/verbs`, { signal });
  const body = await parseBody(response);
  await ensureOk(response, body);
  return VerbListResponseSchema.parse(body).verbs;
}

export async function deleteVerb(infinitive: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/verbs/${encodeURIComponent(infinitive)}`, {
    method: "DELETE",
  });
  const body = await parseBody(response);
  await ensureOk(response, body);
  DeletedVerbResponseSchema.parse(body);
}
