import type { FastifyInstance } from 'fastify'
import {
  hasZodFastifySchemaValidationErrors,
  isResponseSerializationError,
} from 'fastify-type-provider-zod'
import { PublicationNotFoundError } from '../../modules/publications/application/errors/publication-not-found.error'
import {
  DomainError,
  type PublicationDomainErrorCode,
} from '../../modules/publications/domain/errors/publication.error'
import type { ApiError } from './api-error.schema'

const domainErrorStatusCodes = {
  INVALID_PUBLICATION_ID: 422,
  INVALID_WORKSPACE_ID: 422,
  EMPTY_PUBLICATION_TEXT: 422,
  PUBLICATION_TEXT_TOO_LONG: 422,
  INVALID_PUBLICATION_STATE_TRANSITION: 409,
  INVALID_SCHEDULED_AT: 422,
  SCHEDULED_AT_MUST_BE_FUTURE: 422,
  PUBLICATION_NOT_READY: 409,
  EMPTY_PROVIDER_POST_ID: 422,
  EMPTY_PUBLICATION_FAILURE_REASON: 422,
  CORRUPTED_PUBLICATION_STATE: 422,
} as const satisfies Readonly<Record<PublicationDomainErrorCode, 409 | 422>>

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
  app.setErrorHandler<unknown>((error, request, reply) => {
    if (hasZodFastifySchemaValidationErrors(error)) {
      const response = {
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        requestId: request.id,
        issues: error.validation.map((issue) => ({
          path: issue.instancePath || issue.schemaPath || '',
          message: issue.message ?? 'Invalid value',
        })),
      } satisfies ApiError

      return reply.code(400).send(response)
    }

    if (error instanceof PublicationNotFoundError) {
      const response = {
        statusCode: 404,
        code: error.code,
        message: 'Publication not found',
        requestId: request.id,
      } satisfies ApiError

      return reply.code(404).send(response)
    }

    if (error instanceof DomainError) {
      const statusCode = domainErrorStatusCodes[error.code]

      const response = {
        statusCode,
        code: error.code,
        message: error.message,
        requestId: request.id,
      } satisfies ApiError

      return reply.code(statusCode).send(response)
    }

    if (isResponseSerializationError(error)) {
      request.log.error(
        {
          err: error,
          issues: error.cause.issues,
        },
        'Response schema validation failed',
      )

      const response = {
        statusCode: 500,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
        requestId: request.id,
      } satisfies ApiError

      return reply.code(500).send(response)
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

    const response = {
      statusCode,
      code: statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : 'REQUEST_ERROR',
      message:
        statusCode >= 500
          ? 'Internal server error'
          : error instanceof Error
            ? error.message
            : 'Request failed',
      requestId: request.id,
    } satisfies ApiError

    return reply.code(statusCode).send(response)
  })
}
