import { describe, expect, it } from 'vitest'

import { InMemoryPublicationRepository } from '../../src/modules/publications/adapters/in-memory-publication-repository'

import { CreatePublication } from '../../src/modules/publications/application/use-cases/create-publication'

import type { Clock } from '../../src/shared/application/ports/clock'

import type { IdGenerator } from '../../src/shared/application/ports/id-generator'

describe('CreatePublication', () => {
  it('DRAFT 게시물을 생성한다', async () => {
    const repository = new InMemoryPublicationRepository()

    const clock: Clock = {
      now: () => new Date('2026-08-21T10:00:00.000Z'),
    }

    const idGenerator: IdGenerator = {
      generate: () => 'c0ae953c-93c4-49b4-a1d8-f5b900ccb0e0',
    }

    const useCase = new CreatePublication({
      repository,
      clock,
      idGenerator,
    })

    const result = await useCase.execute({
      workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',

      text: 'Hello Fastify',
    })

    expect(result).toEqual({
      id: 'c0ae953c-93c4-49b4-a1d8-f5b900ccb0e0',

      workspaceId: 'bbfd745a-48b7-485a-b072-e46fb5696601',

      text: 'Hello Fastify',

      status: 'DRAFT',

      scheduledAt: null,

      providerPostId: null,

      failureReason: null,

      createdAt: new Date('2026-08-21T10:00:00.000Z'),

      updatedAt: new Date('2026-08-21T10:00:00.000Z'),
    })
  })
})
