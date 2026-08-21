import type { FastifyPluginAsync } from 'fastify'

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get('/live', async () => {
    return {
      status: 'ok' as const,
    }
  })

  app.get('/ready', async () => {
    return {
      status: 'ok' as const,
      checks: {
        application: 'up' as const,
      },
    }
  })
}
