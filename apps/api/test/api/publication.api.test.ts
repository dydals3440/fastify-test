import type { FastifyInstance } from 'fastify'

import { afterEach, describe, expect, it } from 'vitest'

import { createTestApp } from './test-app'

describe('Publication API', () => {
  let app: FastifyInstance | undefined

  afterEach(async () => {
    await app?.close()

    app = undefined
  })

  it('게시물 초안을 생성한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'POST',

      url: '/v1/publications',

      payload: {
        workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',

        text: 'Fastify 배우는 중',
      },
    })

    expect(response.statusCode).toBe(201)

    const body = response.json()

    expect(body).toMatchObject({
      workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',

      text: 'Fastify 배우는 중',

      status: 'DRAFT',
    })

    expect(body.id).toEqual(expect.any(String))

    expect(body.createdAt).toEqual(expect.any(String))
  })

  it('잘못된 body는 400을 반환한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'POST',

      url: '/v1/publications',

      payload: {
        workspaceId: 'not-a-uuid',

        text: '',
      },
    })

    expect(response.statusCode).toBe(400)

    const body = response.json()

    expect(body).toMatchObject({
      statusCode: 400,

      code: 'VALIDATION_ERROR',

      message: 'Request validation failed',
    })

    expect(body.requestId).toEqual(expect.any(String))

    expect(Array.isArray(body.issues)).toBe(true)
  })

  it('생성한 게시물을 조회할 수 있다', async () => {
    app = await createTestApp()

    const workspaceId = 'bbfd745a-48b7-485a-b072-e46fb5696601'

    await app.inject({
      method: 'POST',

      url: '/v1/publications',

      payload: {
        workspaceId,

        text: '첫 번째 게시물',
      },
    })

    await app.inject({
      method: 'POST',

      url: '/v1/publications',

      payload: {
        workspaceId,

        text: '두 번째 게시물',
      },
    })

    const response = await app.inject({
      method: 'GET',

      url: `/v1/publications?workspaceId=${workspaceId}`,
    })

    expect(response.statusCode).toBe(200)

    const body = response.json()

    expect(body.items).toHaveLength(2)
  })

  it('workspaceId가 UUID가 아니면 400을 반환한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',

      url: '/v1/publications?workspaceId=hello',
    })

    expect(response.statusCode).toBe(400)

    expect(response.json()).toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
    })
  })

  it('Publication을 예약할 수 있다', async () => {
    app = await createTestApp()

    const created = (
      await app.inject({
        method: 'POST',
        url: '/v1/publications',
        payload: {
          workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',
          text: '예약 게시물',
        },
      })
    ).json<{ id: string }>()

    const response = await app.inject({
      method: 'POST',
      url: `/v1/publications/${created.id}/schedule`,
      payload: { scheduledAt: '2030-01-01T10:00:00.000Z' },
    })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({
      id: created.id,
      status: 'SCHEDULED',
      scheduledAt: '2030-01-01T10:00:00.000Z',
    })
  })

  it('예약된 Publication을 다시 예약하면 409를 반환한다', async () => {
    app = await createTestApp()

    const created = (
      await app.inject({
        method: 'POST',
        url: '/v1/publications',
        payload: {
          workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',
          text: '예약 게시물',
        },
      })
    ).json<{ id: string }>()
    const url = `/v1/publications/${created.id}/schedule`
    const payload = { scheduledAt: '2030-01-01T10:00:00.000Z' }

    await app.inject({ method: 'POST', url, payload })
    const response = await app.inject({ method: 'POST', url, payload })

    expect(response.statusCode).toBe(409)
    expect(response.json()).toMatchObject({
      statusCode: 409,
      code: 'INVALID_PUBLICATION_STATE_TRANSITION',
    })
  })

  it('OpenAPI 문서에 Publication API가 존재한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',

      url: '/openapi.json',
    })

    expect(response.statusCode).toBe(200)

    const openapi = response.json()

    expect(openapi.openapi).toBe('3.1.0')

    expect(openapi.paths['/v1/publications']).toBeDefined()

    expect(openapi.paths['/v1/publications'].post.operationId).toBe('createPublication')

    expect(openapi.paths['/v1/publications'].get.operationId).toBe('listPublications')
  })

  it('재사용 Schema가 OpenAPI components에 생성된다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',

      url: '/openapi.json',
    })

    const openapi = response.json()

    expect(openapi.components.schemas.Publication).toBeDefined()

    expect(openapi.components.schemas.ApiError).toBeDefined()
  })

  it('존재하지 않는 route는 공통 404 형식으로 반환한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',

      url: '/not-existing-route',
    })

    expect(response.statusCode).toBe(404)

    expect(response.json()).toMatchObject({
      statusCode: 404,

      code: 'ROUTE_NOT_FOUND',

      message: 'Route not found',
    })
  })
})
