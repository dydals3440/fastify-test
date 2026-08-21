import type { FastifyPluginAsync } from 'fastify'

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    '/live',
    {
      schema: {
        hide: true,
      },
    },
    async () => ({
      status: 'ok' as const,
    }),
  )

  app.get(
    '/ready',
    {
      schema: {
        hide: true,
      },
    },
    async () => ({
      status: 'ok' as const,

      checks: {
        application: 'up' as const,
      },
    }),
  )
}
