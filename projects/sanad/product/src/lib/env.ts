// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { z } from 'zod';

const AUTH_SECRET_HINT =
  'BETTER_AUTH_SECRET must be at least 32 characters long. ' +
  'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))" ' +
  'and add it to your .env file.';

const envSchema = z
  .object({
    GEMINI_API_KEY: z.string().trim().min(1).optional(),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, AUTH_SECRET_HINT)
      .optional(),
    APP_URL: z
      .url({
        protocol: /^https?$/,
        error: 'Must be a valid URL starting with http:// or https://',
      })
      .default('http://localhost:3000'),
    DATABASE_URL: z.string().trim().min(1).optional(),
    DATA_DIR: z.string().trim().min(1).default('.data'),
    CLIENT_IP_HEADER: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, 'Must be a header name, for example x-real-ip.')
      .optional(),
    EMAIL_PROVIDER: z.enum(['file', 'resend']).optional(),
    EMAIL_API_KEY: z.string().trim().min(1).optional(),
    EMAIL_FROM: z.string().trim().min(3).optional(),
    EMAIL_API_URL: z
      .url({ protocol: /^https$/, error: 'Must be an https:// address.' })
      .optional(),
    AI_DAILY_BUDGET_USD: z.coerce.number().finite().nonnegative().default(1),
    AI_PROVIDER: z.enum(['gemini', 'scripted']).default('gemini'),
    ALLOW_TEST_AI: z
      .string()
      .trim()
      .optional()
      .transform((value): boolean => value === '1'),
    RELAX_AUTH_LIMITS: z
      .string()
      .trim()
      .refine((value) => value === '1', {
        message: 'RELAX_AUTH_LIMITS must be "1" or empty.',
      })
      .optional()
      .transform((value): boolean => value === '1'),
    AI_MODEL_MAIN: z.string().trim().min(1).default('gemini-4-hydrogen'),
    AI_MODEL_LITE: z.string().trim().min(1).default('gemini-3.5-flash-lite'),
    AI_MODEL_EMBED: z.string().trim().min(1).default('gemini-embedding-2'),
    AI_MODEL_IMAGE: z
      .string()
      .trim()
      .min(1)
      .default('gemini-3.1-flash-lite-image'),
    AI_MODEL_SPEECH: z
      .string()
      .trim()
      .min(1)
      .default('gemini-3.8-flash-lite-tts'),
  })
  .refine(
    (data) => data.AI_PROVIDER !== 'scripted' || data.ALLOW_TEST_AI === true,
    {
      path: ['AI_PROVIDER'],
      message: 'AI_PROVIDER=scripted requires ALLOW_TEST_AI=1 to be set.',
    },
  )
  .refine(
    (data) => !data.RELAX_AUTH_LIMITS || data.ALLOW_TEST_AI === true,
    {
      path: ['RELAX_AUTH_LIMITS'],
      message: 'RELAX_AUTH_LIMITS=1 requires ALLOW_TEST_AI=1 to be set.',
    },
  )
  .refine(
    (data) =>
      data.EMAIL_PROVIDER !== 'resend' ||
      (data.EMAIL_API_KEY !== undefined && data.EMAIL_FROM !== undefined),
    {
      path: ['EMAIL_PROVIDER'],
      message: 'EMAIL_PROVIDER=resend requires EMAIL_API_KEY and EMAIL_FROM.',
    },
  );

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

function normalizeEnvInput(
  source: Record<string, string | undefined>,
): Record<string, string | undefined> {
  const normalized: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(source)) {
    if (typeof value === 'string' && value.trim() === '') {
      normalized[key] = undefined;
    } else {
      normalized[key] = value;
    }
  }
  return normalized;
}

export function getEnv(): Env {
  if (cachedEnv !== null) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(normalizeEnvInput(process.env));
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join('.') : 'env';
        return `${field}: ${issue.message}`;
      })
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getAuthSecret(): string {
  const secret = getEnv().BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(`BETTER_AUTH_SECRET is required. ${AUTH_SECRET_HINT}`);
  }
  return secret;
}

export function resetEnvForTests(): void {
  cachedEnv = null;
}
