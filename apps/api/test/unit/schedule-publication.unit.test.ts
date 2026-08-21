import { describe, expect, it } from 'vitest'

import { InMemoryPublicationRepository } from '../../src/modules/publications/adapters/in-memory-publication-repository'
import { SchedulePublication } from '../../src/modules/publications/application/use-cases/schedule-publication'
import { Publication } from '../../src/modules/publications/domain/entities/publication'
import type { Clock } from '../../src/shared/application/ports/clock'

describe('SchedulePublication', () => {
  it('Repository의 Publication을 예약한다', async () => {
    const repository = new InMemoryPublicationRepository()
    const publication = Publication.create({
      id: 'c0ae953c-93c4-49b4-a1d8-f5b900ccb0e0',
      workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',
      text: 'Fastify',
      now: new Date('2026-08-21T10:00:00.000Z'),
    })
    await repository.save(publication)

    const clock: Clock = {
      now: () => new Date('2026-08-21T11:00:00.000Z'),
    }
    const useCase = new SchedulePublication({ repository, clock })

    const result = await useCase.execute({
      publicationId: publication.id,
      scheduledAt: new Date('2026-08-22T10:00:00.000Z'),
    })

    expect(result.status).toBe('SCHEDULED')
    await expect(repository.findById(publication.id)).resolves.toMatchObject({
      status: 'SCHEDULED',
    })
  })
})
