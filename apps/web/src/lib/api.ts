import {
  ApiErrorSchema,
  DeletedVerbResponseSchema,
  VerbListResponseSchema,
  VerbSheetResponseSchema,
  type VerbSheetResponse,
  type VerbSummary,
} from "@lexio/shared";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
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
    throw new ApiRequestError(response.status, parsed.data.error.message, parsed.data.error.code);
  }
  throw new ApiRequestError(response.status, "Não foi possível falar com a API.", "NETWORK");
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
