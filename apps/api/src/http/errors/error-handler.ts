import type { FastifyInstance } from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  isResponseSerializationError,
} from 'fastify-type-provider-zod'

function getClientErrorStatusCode(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null || !('statusCode' in error)) {
    return undefined
  }

  const { statusCode } = error

  return typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500
    ? statusCode
    : undefined
}

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      return reply.code(400).send({
        statusCode: 400,

        code: 'VALIDATION_ERROR',

        message: 'Request validation failed',

        requestId: request.id,

        issues: error.validation.map((issue) => ({
          path: issue.instancePath || issue.schemaPath || '',

          message: issue.message ?? 'Invalid value',
        })),
      })
    }

    if (isResponseSerializationError(error)) {
      request.log.error(
        {
          err: error,
          issues: error.cause.issues,
        },
        'Response schema validation failed',
      )

      return reply.code(500).send({
        statusCode: 500,

        code: 'INTERNAL_SERVER_ERROR',

        message: 'Internal server error',

        requestId: request.id,
      })
    }

    const statusCode = getClientErrorStatusCode(error) ?? 500

    if (statusCode >= 500) {
      request.log.error(
        {
          err: error,
        },
        'Unhandled request error',
      )
    }

    return reply.code(statusCode).send({
      statusCode,

      code: statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',

      message:
        statusCode >= 500
          ? 'Internal server error'
          : error instanceof Error
            ? error.message
            : 'Request failed',

      requestId: request.id,
    })
  })
}
