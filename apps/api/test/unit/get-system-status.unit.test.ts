import { describe, expect, it } from 'vitest'

import type { Clock } from '../../src/modules/system/application/ports/clock'
import type { RuntimeInfo } from '../../src/modules/system/application/ports/runtime-info'
import { GetSystemStatus } from '../../src/modules/system/application/use-cases/get-system-status'

describe('GetSystemStatus', () => {
  it('주입된 시계와 런타임 정보로 시스템 상태를 만든다', () => {
    const clock: Clock = {
      now: () => new Date('2026-08-21T12:00:00.000Z'),
    }

    const runtimeInfo: RuntimeInfo = {
      uptimeSeconds: () => 42.9,
      nodeVersion: () => 'v24.19.0',
    }

    const getSystemStatus = new GetSystemStatus({
      clock,
      runtimeInfo,
      serviceName: 'test-api',
      serviceVersion: '1.2.3',
      environment: 'test',
    })

    const result = getSystemStatus.execute()

    expect(result).toEqual({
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
