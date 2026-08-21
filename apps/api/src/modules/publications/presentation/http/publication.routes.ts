import type { FastifyPluginAsync } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'

import { apiErrorSchema } from '../../../../http/errors/api-error.schema'
import type { CreatePublication } from '../../application/use-cases/create-publication'
import type { ListPublications } from '../../application/use-cases/list-publications'
import { toPublicationResponse } from './publication.presenter'
import {
  createPublicationBodySchema,
  listPublicationsQuerySchema,
  listPublicationsResponseSchema,
  publicationIdParamsSchema,
  publicationResponseSchema,
  schedulePublicationBodySchema,
} from './publication.schemas'

import type { SchedulePublication } from '../../application/use-cases/schedule-publication'
import type { CancelPublication } from '../../application/use-cases/cancel-publication'

type PublicationRoutesOptions = Readonly<{
  createPublication: CreatePublication
  listPublications: ListPublications
  schedulePublication: SchedulePublication
  cancelPublication: CancelPublication
}>

export const publicationRoutes: FastifyPluginAsync<PublicationRoutesOptions> = async (
  app,
  options,
) => {
  const api = app.withTypeProvider<ZodTypeProvider>()

  api.route({
    method: 'POST',

    url: '',

    schema: {
      tags: ['Publications'],

      summary: '게시물 초안 생성',

      description: 'Workspace에 새로운 게시물 초안을 생성합니다.',

      operationId: 'createPublication',

      body: createPublicationBodySchema,

      response: {
        201: publicationResponseSchema,
        400: apiErrorSchema,
        500: apiErrorSchema,
      },
    },

    handler: async (request, reply) => {
      const publication = await options.createPublication.execute({
        workspaceId: request.body.workspaceId,
        text: request.body.text,
      })

      return reply.code(201).send(toPublicationResponse(publication))
    },
  })

  api.route({
    method: 'GET',

    url: '',

    schema: {
      tags: ['Publications'],

      summary: '게시물 목록 조회',

      description: 'Workspace에 속한 게시물 목록을 조회합니다.',

      operationId: 'listPublications',

      querystring: listPublicationsQuerySchema,

      response: {
        200: listPublicationsResponseSchema,
        400: apiErrorSchema,
        500: apiErrorSchema,
      },
    },

    handler: async (request, reply) => {
      const publications = await options.listPublications.execute({
        workspaceId: request.query.workspaceId,
      })

      return reply.code(200).send({
        items: publications.map(toPublicationResponse),
      })
    },
  })
  api.route({
    method: 'POST',

    url: '/:publicationId/schedule',

    schema: {
      tags: ['Publications'],

      summary: '게시물 예약',

      operationId: 'schedulePublication',

      params: publicationIdParamsSchema,

      body: schedulePublicationBodySchema,

      response: {
        200: publicationResponseSchema,

        400: apiErrorSchema,

        404: apiErrorSchema,

        409: apiErrorSchema,

        422: apiErrorSchema,

        500: apiErrorSchema,
      },
    },

    handler: async (request, reply) => {
      const publication = await options.schedulePublication.execute({
        publicationId: request.params.publicationId,

        scheduledAt: new Date(request.body.scheduledAt),
      })

      return reply.code(200).send(toPublicationResponse(publication))
    },
  })

  api.route({
    method: 'POST',

    url: '/:publicationId/cancel',

    schema: {
      tags: ['Publications'],

      summary: '게시물 예약 취소',

      operationId: 'cancelPublication',

      params: publicationIdParamsSchema,

      response: {
        200: publicationResponseSchema,

        400: apiErrorSchema,

        404: apiErrorSchema,

        409: apiErrorSchema,

        500: apiErrorSchema,
      },
    },

    handler: async (request, reply) => {
      const publication = await options.cancelPublication.execute({
        publicationId: request.params.publicationId,
      })

      return reply.code(200).send(toPublicationResponse(publication))
    },
  })
}
