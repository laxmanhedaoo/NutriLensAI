import "server-only";
import { z } from "zod";

/**
 * Server-side settings, read only from environment variables
 * (.env.local in development, real env vars in production). Never hardcode secrets.
 * Provider-specific keys are checked by the AI provider factory when that provider is chosen.
 */
const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  AI_PROVIDER: z.enum(["gemini", "openai"]).default("gemini"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().optional(),
});

export type ServerEnv = z.infer<typeof EnvSchema>;

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  // Treat empty strings as "not set" so blank lines in .env files behave as missing.
  const raw = Object.fromEntries(
    Object.keys(EnvSchema.shape).map((k) => [k, process.env[k] || undefined]),
  );
  const parsed = EnvSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    // Names only — never echo values, they may be secrets.
    throw new Error(`Invalid server configuration: check ${fields}`);
  }
  cached = parsed.data;
  return cached;
}
