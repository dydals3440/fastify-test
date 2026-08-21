import { randomUUID } from 'node:crypto'

import Fastify, { type FastifyInstance } from 'fastify'

import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod'

import type { AppConfig } from '../config/env'

import { registerErrorHandler } from '../http/errors/error-handler'

import { registerNotFoundHandler } from '../http/errors/not-found-handler'

import { healthRoutes } from '../http/health.routes'

import { publicationRoutes } from '../modules/publications/presentation/http/publication.routes'

import { systemRoutes } from '../modules/system/presentation/http/system.routes'

import type { AppContainer } from './build-container'

import { buildLoggerOptions } from './logger-options'

import { registerOpenApi } from './register-openapi'

type BuildAppOptions = Readonly<{
  config: AppConfig
  container: AppContainer
}>

export async function buildApp({ config, container }: BuildAppOptions): Promise<FastifyInstance> {
  const app = Fastify({
    logger: buildLoggerOptions(config),

    genReqId: () => randomUUID(),

    requestTimeout: config.REQUEST_TIMEOUT_MS,

    handlerTimeout: config.HANDLER_TIMEOUT_MS,

    bodyLimit: config.BODY_LIMIT_BYTES,

    forceCloseConnections: 'idle',

    return503OnClosing: true,
  })

  /*
   * 1. Schema engine
   */
  app.setValidatorCompiler(validatorCompiler)

  app.setSerializerCompiler(serializerCompiler)

  /*
   * 2. Swagger
   *
   * Route보다 반드시 먼저.
   */
  await registerOpenApi(app, config)

  /*
   * 3. Global HTTP errors
   */
  registerErrorHandler(app)

  registerNotFoundHandler(app)

  /*
   * 4. Routes
   */
  await app.register(healthRoutes, {
    prefix: '/health',
  })

  await app.register(systemRoutes, {
    prefix: '/v1',

    getSystemStatus: container.getSystemStatus,
  })

  await app.register(publicationRoutes, {
    prefix: '/v1/publications',

    createPublication: container.createPublication,

    listPublications: container.listPublications,

    schedulePublication: container.schedulePublication,

    cancelPublication: container.cancelPublication,
  })

  await app.ready()

  return app
}
