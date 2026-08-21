import type { FastifyInstance } from 'fastify'

export function registerNotFoundHandler(app: FastifyInstance): void {
  app.setNotFoundHandler((request, reply) => {
    return reply.code(404).send({
      statusCode: 404,
      code: 'ROUTE_NOT_FOUND',
      message: 'Route not found',
      requestId: request.id,
    })
  })
}
