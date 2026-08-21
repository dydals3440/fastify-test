import { randomUUID } from 'node:crypto'

import Fastify, { type FastifyInstance } from 'fastify'

import type { AppConfig } from '../config/env'
import { healthRoutes } from '../http/health.routes'
import { systemRoutes } from '../modules/system/presentation/http/system.routes'
import type { AppContainer } from './build-container'
import { buildLoggerOptions } from './logger-options'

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

  app.register(healthRoutes, {
    prefix: '/health',
  })

  app.register(systemRoutes, {
    prefix: '/v1',
    getSystemStatus: container.getSystemStatus,
  })

  await app.ready()

  return app
}
