import type { Clock } from '../../../../shared/application/ports/clock'

import { PublicationNotFoundError } from '../errors/publication-not-found.error'

import { toPublicationOutput, type PublicationOutput } from '../mappers/publication-output'

import type { PublicationRepository } from '../ports/publication-repository'

export type CancelPublicationCommand = Readonly<{
  publicationId: string
}>

type Dependencies = Readonly<{
  repository: PublicationRepository

  clock: Clock
}>

export class CancelPublication {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: CancelPublicationCommand): Promise<PublicationOutput> {
    const publication = await this.dependencies.repository.findById(command.publicationId)

    if (!publication) {
      throw new PublicationNotFoundError(command.publicationId)
    }

    publication.cancel({
      now: this.dependencies.clock.now(),
    })

    await this.dependencies.repository.save(publication)

    return toPublicationOutput(publication)
  }
}
