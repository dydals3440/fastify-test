import type { FastifyPluginAsync } from 'fastify'

import type { GetSystemStatus } from '../../application/use-cases/get-system-status'

type SystemRoutesOptions = Readonly<{
  getSystemStatus: GetSystemStatus
}>

export const systemRoutes: FastifyPluginAsync<SystemRoutesOptions> = async (app, options) => {
  app.get('/system', async (_request, reply) => {
    const result = options.getSystemStatus.execute()

    return reply.code(200).send(result)
  })
}
