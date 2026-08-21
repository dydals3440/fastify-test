import process from 'node:process'

import type { RuntimeInfo } from '../application/ports/runtime-info'

export class NodeRuntimeInfo implements RuntimeInfo {
  uptimeSeconds(): number {
    return process.uptime()
  }

  nodeVersion(): string {
    return process.version
  }
}
