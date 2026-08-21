import type { FastifyInstance } from 'fastify'

import { buildApp } from '../../src/bootstrap/build-app'
import type { AppContainer } from '../../src/bootstrap/build-container'
import { buildContainer } from '../../src/bootstrap/build-container'
import { parseEnv } from '../../src/config/env'

export async function createTestApp(
  overrideContainer?: (base: AppContainer) => AppContainer,
): Promise<FastifyInstance> {
  const config = parseEnv({
    NODE_ENV: 'test',

    SERVICE_NAME: 'test-api',

    SERVICE_VERSION: '1.2.3',

    HOST: '127.0.0.1',

    PORT: '0',

    LOG_LEVEL: 'silent',
  })

  const baseContainer = buildContainer(config)

  const container = overrideContainer ? overrideContainer(baseContainer) : baseContainer

  return buildApp({
    config,
    container,
  })
}
