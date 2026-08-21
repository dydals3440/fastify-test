import process from 'node:process'

import type { FastifyInstance } from 'fastify'

type ShutdownReason = NodeJS.Signals | 'uncaughtException' | 'unhandledRejection'

type InstallGracefulShutdownOptions = Readonly<{
  app: FastifyInstance
  timeoutMs: number
}>

export function installGracefulShutdown({ app, timeoutMs }: InstallGracefulShutdownOptions): void {
  let shuttingDown = false

  async function shutdown(reason: ShutdownReason, error?: Error): Promise<void> {
    if (shuttingDown) {
      return
    }

    shuttingDown = true

    if (error) {
      process.exitCode = 1

      app.log.fatal(
        {
          err: error,
          reason,
        },
        'Fatal process error',
      )
    } else {
      app.log.info(
        {
          reason,
        },
        'Shutdown requested',
      )
    }

    const forceExitTimer = setTimeout(() => {
      app.log.fatal(
        {
          reason,
          timeoutMs,
        },
        'Graceful shutdown timed out',
      )

      process.exit(1)
    }, timeoutMs)

    forceExitTimer.unref()

    try {
      await app.close()

      app.log.info(
        {
          reason,
        },
        'Server stopped',
      )
    } catch (closeError) {
      process.exitCode = 1

      app.log.error(
        {
          err: closeError,
          reason,
        },
        'Server shutdown failed',
      )
    } finally {
      clearTimeout(forceExitTimer)
    }
  }

  process.once('SIGINT', () => {
    void shutdown('SIGINT')
  })

  process.once('SIGTERM', () => {
    void shutdown('SIGTERM')
  })

  process.once('uncaughtException', (error) => {
    void shutdown('uncaughtException', error)
  })

  process.once('unhandledRejection', (reason) => {
    const error = reason instanceof Error ? reason : new Error(String(reason))

    void shutdown('unhandledRejection', error)
  })
}
