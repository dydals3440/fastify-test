import type { AppConfig } from '../config/env'

import { InMemoryPublicationRepository } from '../modules/publications/adapters/in-memory-publication-repository'
import { CreatePublication } from '../modules/publications/application/use-cases/create-publication'
import { ListPublications } from '../modules/publications/application/use-cases/list-publications'

import { NodeRuntimeInfo } from '../modules/system/adapters/node-runtime-info'
import { GetSystemStatus } from '../modules/system/application/use-cases/get-system-status'

import { SystemClock } from '../shared/adapters/system-clock'
import { UuidGenerator } from '../shared/adapters/uuid-generator'

export type AppContainer = Readonly<{
  getSystemStatus: GetSystemStatus

  createPublication: CreatePublication

  listPublications: ListPublications
}>

export function buildContainer(config: AppConfig): AppContainer {
  /*
   * Infrastructure / shared adapters
   */
  const clock = new SystemClock()

  const idGenerator = new UuidGenerator()

  /*
   * Repositories
   */
  const publicationRepository = new InMemoryPublicationRepository()

  /*
   * System application
   */
  const runtimeInfo = new NodeRuntimeInfo()

  const getSystemStatus = new GetSystemStatus({
    clock,
    runtimeInfo,
    serviceName: config.SERVICE_NAME,
    serviceVersion: config.SERVICE_VERSION,
    environment: config.NODE_ENV,
  })

  /*
   * Publication application
   */
  const createPublication = new CreatePublication({
    repository: publicationRepository,
    clock,
    idGenerator,
  })

  const listPublications = new ListPublications({
    repository: publicationRepository,
  })

  return Object.freeze({
    getSystemStatus,
    createPublication,
    listPublications,
  })
}
