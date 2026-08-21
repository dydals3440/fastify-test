import type { AppConfig } from '../config/env'

export function buildLoggerOptions(config: AppConfig) {
  if (config.NODE_ENV === 'test') {
    return false as const
  }

  const baseOptions = {
    level: config.LOG_LEVEL,

    base: {
      service: config.SERVICE_NAME,
      version: config.SERVICE_VERSION,
      environment: config.NODE_ENV,
    },

    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie'],
      censor: '[REDACTED]',
    },
  }

  if (config.NODE_ENV === 'development') {
    return {
      ...baseOptions,

      transport: {
        target: 'pino-pretty',

        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          singleLine: true,
          ignore: 'pid,hostname',
        },
      },
    }
  }

  return baseOptions
}
