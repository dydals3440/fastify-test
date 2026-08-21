import type { Clock } from '../../../../shared/application/ports/clock'
import type { IdGenerator } from '../../../../shared/application/ports/id-generator'

import { Publication } from '../../domain/entities/publication'

import { toPublicationOutput, type PublicationOutput } from '../mappers/publication-output'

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

  async execute(command: CreatePublicationCommand): Promise<PublicationOutput> {
    const now = this.dependencies.clock.now()

    const publication = Publication.create({
      id: this.dependencies.idGenerator.generate(),

      workspaceId: command.workspaceId,

      text: command.text,

      now,
    })

    await this.dependencies.repository.save(publication)

    return toPublicationOutput(publication)
  }
}
