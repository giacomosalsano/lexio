import { z } from "zod";

const CURRENT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const RETIRED_GEMINI_MODELS = new Set(["gemini-2.0-flash", "gemini-2.5-flash"]);

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  GEMINI_API_KEY: z.string().optional().default(""),
  GEMINI_MODEL: z.string().min(1).default(CURRENT_GEMINI_MODEL),
  REDIS_TTL_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 24 * 30),
  WEB_ORIGIN: z.string().min(1).default("http://localhost:5173"),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    const details = Object.entries(fields)
      .map(([key, messages]) => `${key}: ${(messages ?? []).join(", ")}`)
      .join("\n");
    throw new Error(`Variáveis de ambiente inválidas:\n${details}`);
  }
  const env = parsed.data;
  if (RETIRED_GEMINI_MODELS.has(env.GEMINI_MODEL)) {
    return { ...env, GEMINI_MODEL: CURRENT_GEMINI_MODEL };
  }
  return env;
}
