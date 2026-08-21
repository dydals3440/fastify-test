import type { FastifyInstance } from 'fastify'
import { afterEach, describe, expect, it } from 'vitest'

import { buildApp } from '../../src/bootstrap/build-app'
import { buildContainer, type AppContainer } from '../../src/bootstrap/build-container'
import { parseEnv } from '../../src/config/env'
import type { Clock } from '../../src/shared/application/ports/clock'
import type { RuntimeInfo } from '../../src/modules/system/application/ports/runtime-info'
import { GetSystemStatus } from '../../src/modules/system/application/use-cases/get-system-status'

async function createTestApp(): Promise<FastifyInstance> {
  const config = parseEnv({
    NODE_ENV: 'test',
    SERVICE_NAME: 'test-api',
    SERVICE_VERSION: '1.2.3',
    HOST: '127.0.0.1',
    PORT: '0',
  })

  const clock: Clock = {
    now: () => new Date('2026-08-21T12:00:00.000Z'),
  }

  const runtimeInfo: RuntimeInfo = {
    uptimeSeconds: () => 42.9,
    nodeVersion: () => 'v24.19.0',
  }

  const container: AppContainer = Object.freeze({
    ...buildContainer(config),
    getSystemStatus: new GetSystemStatus({
      clock,
      runtimeInfo,
      serviceName: config.SERVICE_NAME,
      serviceVersion: config.SERVICE_VERSION,
      environment: config.NODE_ENV,
    }),
  })

  return buildApp({
    config,
    container,
  })
}

describe('System API', () => {
  let app: FastifyInstance | undefined

  afterEach(async () => {
    await app?.close()
    app = undefined
  })

  it('GET /health/live는 프로세스 상태를 반환한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',
      url: '/health/live',
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers['content-type']).toContain('application/json')

    expect(response.json()).toEqual({
      status: 'ok',
    })
  })

  it('GET /v1/system은 주입된 Use Case 결과를 반환한다', async () => {
    app = await createTestApp()

    const response = await app.inject({
      method: 'GET',
      url: '/v1/system',
    })

    expect(response.statusCode).toBe(200)
    expect(response.headers['content-type']).toContain('application/json')

    expect(response.json()).toEqual({
      status: 'ok',
      service: 'test-api',
      version: '1.2.3',
      environment: 'test',
      now: '2026-08-21T12:00:00.000Z',
      uptimeSeconds: 42,
      nodeVersion: 'v24.19.0',
    })
  })
})
