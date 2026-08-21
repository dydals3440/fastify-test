import type { AppConfig } from '../config/env'
import { NodeRuntimeInfo } from '../modules/system/adapters/node-runtime-info'
import { SystemClock } from '../modules/system/adapters/system-clock'
import { GetSystemStatus } from '../modules/system/application/use-cases/get-system-status'

export type AppContainer = Readonly<{
  getSystemStatus: GetSystemStatus
}>

export function buildContainer(config: AppConfig): AppContainer {
  const clock = new SystemClock()
  const runtimeInfo = new NodeRuntimeInfo()

  const getSystemStatus = new GetSystemStatus({
    clock,
    runtimeInfo,
    serviceName: config.SERVICE_NAME,
    serviceVersion: config.SERVICE_VERSION,
    environment: config.NODE_ENV,
  })

  return Object.freeze({
    getSystemStatus,
  })
}
