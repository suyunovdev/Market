import { z } from 'zod';

/** docs/arxitektura.md, 11-bo'lim: backend env o'zgaruvchilari. */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32, 'kamida 32 belgi (openssl rand -base64 48)'),
  JWT_ACCESS_TTL: z.string().default('15m'),
  REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(14),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((val) => val === 'true'),
  APP_URL: z.string().default('http://localhost:5173'),
  APP_TIMEZONE: z.string().default('Asia/Tashkent'),
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_IMAGE_MB: z.coerce.number().positive().default(3),
  TRIAL_DAYS: z.coerce.number().int().nonnegative().default(14),
  RETURN_DAYS: z.coerce.number().int().nonnegative().default(30),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_BOT_USERNAME: z.string().optional(),
  SEED_PASSWORD: z.string().optional(),
  SUPER_ADMIN_PHONE: z.string().optional(),
  SUPER_ADMIN_PASSWORD: z.string().optional(),
  CORS_ORIGIN: z.string().optional(),
  GIT_SHA: z.string().default('dev'),
});

export type EnvConfig = z.infer<typeof envSchema>;

const REQUIRED_FIELD_MESSAGES: Record<string, string> = {
  DATABASE_URL: 'DATABASE_URL berilmagan',
  JWT_ACCESS_SECRET: 'JWT_ACCESS_SECRET berilmagan yoki 32 belgidan qisqa',
};

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const errorMessages = result.error.issues
      .map((issue) => {
        const fieldName = issue.path[0]?.toString() || '';
        if (REQUIRED_FIELD_MESSAGES[fieldName]) {
          return ` - ${REQUIRED_FIELD_MESSAGES[fieldName]}`;
        }
        return ` - ${fieldName || "O'zgaruvchi"}: ${issue.message}`;
      })
      .join('\n');
    throw new Error(`\n[ENV XATOSI]: Quyidagi o'zgaruvchilar noto'g'ri:\n${errorMessages}\n`);
  }
  return result.data;
}
