import type { Clock } from '../../../../shared/application/ports/clock'
import type { IdGenerator } from '../../../../shared/application/ports/id-generator'
import type { PublicationRecord } from '../models/publication-record'
import type { PublicationRepository } from '../ports/publication-repository'

export type CreatePublicationCommand = Readonly<{
  workspaceId: string
  text: string
}>

type Dependencies = Readonly<{
  repository: PublicationRepository
  clock: Clock
  idGenerator: IdGenerator
}>

export class CreatePublication {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: CreatePublicationCommand): Promise<PublicationRecord> {
    const publication: PublicationRecord = {
      id: this.dependencies.idGenerator.generate(),
      workspaceId: command.workspaceId,
      text: command.text,
      status: 'DRAFT',
      createdAt: this.dependencies.clock.now(),
    }

    await this.dependencies.repository.save(publication)

    return publication
  }
}
