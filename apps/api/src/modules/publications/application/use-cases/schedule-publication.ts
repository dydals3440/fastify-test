// use-case의 책임
// 1. Repository에서 Aggregate 조회
// 2. Domain method 호출
// 3. Repository에 저장
import type { Clock } from '../../../../shared/application/ports/clock'

import { PublicationNotFoundError } from '../errors/publication-not-found.error'

import { toPublicationOutput, type PublicationOutput } from '../mappers/publication-output'

import type { PublicationRepository } from '../ports/publication-repository'

export type SchedulePublicationCommand = Readonly<{
  publicationId: string

  scheduledAt: Date
}>

type Dependencies = Readonly<{
  repository: PublicationRepository

  clock: Clock
}>

export class SchedulePublication {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(command: SchedulePublicationCommand): Promise<PublicationOutput> {
    const publication = await this.dependencies.repository.findById(command.publicationId)

    if (!publication) {
      throw new PublicationNotFoundError(command.publicationId)
    }

    publication.schedule({
      scheduledAt: command.scheduledAt,

      now: this.dependencies.clock.now(),
    })

    await this.dependencies.repository.save(publication)

    return toPublicationOutput(publication)
  }
}
