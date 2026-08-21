import { z } from 'zod'

const environmentSchema = z.enum(['development', 'test', 'production'])

const logLevelSchema = z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])

const envSchema = z.object({
  NODE_ENV: environmentSchema.default('development'),

  SERVICE_NAME: z.string().trim().min(1).default('publish-flow-api'),
  SERVICE_VERSION: z.string().trim().min(1).default('0.1.0'),

  HOST: z.string().trim().min(1).default('127.0.0.1'),

  // 0은 운영체제에 사용 가능한 포트를 자동 할당하라는 뜻으로 사용한다.
  PORT: z.coerce.number().int().min(0).max(65_535).default(3_000),

  LOG_LEVEL: logLevelSchema.default('info'),

  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  HANDLER_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  SHUTDOWN_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),

  BODY_LIMIT_BYTES: z.coerce.number().int().positive().default(1_048_576),
})

export type AppConfig = z.infer<typeof envSchema>

export function parseEnv(input: NodeJS.ProcessEnv): AppConfig {
  const result = envSchema.safeParse(input)

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const path = issue.path.join('.') || '<root>'

        return `- ${path}: ${issue.message}`
      })
      .join('\n')

    throw new Error(`Invalid environment configuration:\n${details}`)
  }

  return result.data
}
