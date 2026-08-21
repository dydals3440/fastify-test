import process from 'node:process'

import type { FastifyInstance } from 'fastify'

import { parseEnv } from '../config/env'
import { loadLocalEnvFile } from '../config/load-env-file'
import { buildApp } from './build-app'
import { buildContainer } from './build-container'
import { installGracefulShutdown } from './graceful-shutdown'

async function main(): Promise<void> {
  let app: FastifyInstance | undefined

  try {
    loadLocalEnvFile()

    const config = parseEnv(process.env)
    const container = buildContainer(config)

    app = await buildApp({
      config,
      container,
    })

    const address = await app.listen({
      host: config.HOST,
      port: config.PORT,
    })

    installGracefulShutdown({
      app,
      timeoutMs: config.SHUTDOWN_TIMEOUT_MS,
    })

    app.log.info(
      {
        address,
        service: config.SERVICE_NAME,
        version: config.SERVICE_VERSION,
        environment: config.NODE_ENV,
      },
      'API server started',
    )
  } catch (error) {
    process.exitCode = 1

    if (!app) {
      console.error('[bootstrap] API server failed to initialize', error)
      return
    }

    app.log.fatal(
      {
        err: error,
      },
      'API server failed to start',
    )

    try {
      await app.close()
    } catch (closeError) {
      app.log.error(
        {
          err: closeError,
        },
        'Failed to close server after startup error',
      )
    }
  }
}

await main()
