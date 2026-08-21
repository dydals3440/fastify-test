import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import type { FastifyInstance } from 'fastify'
import { jsonSchemaTransform, jsonSchemaTransformObject } from 'fastify-type-provider-zod'

import type { AppConfig } from '../config/env'

export async function registerOpenApi(app: FastifyInstance, config: AppConfig): Promise<void> {
  await app.register(fastifySwagger, {
    openapi: {
      openapi: '3.1.0',

      info: {
        title: 'Publish Flow API',

        description: 'Fastify + Clean Architecture 기반 소셜 게시물 발행 API',

        version: config.SERVICE_VERSION,
      },

      tags: [
        {
          name: 'Publications',
          description: '게시물 작성 및 예약 발행 API',
        },

        {
          name: 'System',
          description: '시스템 정보 API',
        },
      ],

      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },

    transform: jsonSchemaTransform,

    transformObject: jsonSchemaTransformObject,
  })

  await app.register(fastifySwaggerUi, {
    routePrefix: '/docs',

    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },

    staticCSP: true,
  })

  app.get(
    '/openapi.json',
    {
      schema: {
        hide: true,
      },
    },
    async () => app.swagger(),
  )
}
