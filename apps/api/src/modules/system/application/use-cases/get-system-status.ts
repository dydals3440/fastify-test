import type { Clock } from '../../../../shared/application/ports/clock'
import type { RuntimeInfo } from '../ports/runtime-info'

export type SystemStatus = Readonly<{
  status: 'ok'
  service: string
  version: string
  environment: string
  now: string
  uptimeSeconds: number
  nodeVersion: string
}>

type Dependencies = Readonly<{
  clock: Clock
  runtimeInfo: RuntimeInfo
  serviceName: string
  serviceVersion: string
  environment: string
}>

export class GetSystemStatus {
  constructor(private readonly dependencies: Dependencies) {}

  execute(): SystemStatus {
    const { clock, runtimeInfo, serviceName, serviceVersion, environment } = this.dependencies

    return {
      status: 'ok',
      service: serviceName,
      version: serviceVersion,
      environment,
      now: clock.now().toISOString(),
      uptimeSeconds: Math.floor(runtimeInfo.uptimeSeconds()),
      nodeVersion: runtimeInfo.nodeVersion(),
    }
  }
}
