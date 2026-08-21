import { describe, expect, it } from 'vitest'

import { Publication } from '../../src/modules/publications/domain/entities/publication'
import {
  InvalidPublicationStateTransitionError,
  PublicationNotReadyError,
  ScheduledAtMustBeFutureError,
} from '../../src/modules/publications/domain/errors/publication.error'

const publicationId = 'c0ae953c-93c4-49b4-a1d8-f5b900ccb0e0'
const workspaceId = 'bbfd745a-48b7-485a-b072-e46fb5696601'
const createdAt = new Date('2026-08-21T10:00:00.000Z')
const scheduledAt = new Date('2026-08-22T10:00:00.000Z')

function createPublication(): Publication {
  return Publication.create({
    id: publicationId,
    workspaceId,
    text: 'Fastify Clean Architecture',
    now: createdAt,
  })
}

function createProcessingPublication(): Publication {
  const publication = createPublication()

  publication.schedule({ scheduledAt, now: createdAt })
  publication.startPublishing({ now: scheduledAt })

  return publication
}

describe('Publication Aggregate', () => {
  it('새 Publication은 DRAFT 상태로 생성된다', () => {
    const publication = createPublication()

    expect(publication.status).toBe('DRAFT')
    expect(publication.scheduledAt).toBeNull()
    expect(publication.providerPostId).toBeNull()
    expect(publication.failureReason).toBeNull()
  })

  it('생성하면 publication.created.v1 이벤트를 기록한다', () => {
    const events = createPublication().pullDomainEvents()

    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({
      name: 'publication.created.v1',
      aggregateType: 'Publication',
      aggregateId: publicationId,
      payload: { workspaceId },
    })
  })

  it('pullDomainEvents는 이벤트를 꺼낸 뒤 내부 목록을 비운다', () => {
    const publication = createPublication()

    expect(publication.pullDomainEvents()).toHaveLength(1)
    expect(publication.pullDomainEvents()).toEqual([])
  })

  it('DRAFT Publication을 미래 시각으로 예약할 수 있다', () => {
    const publication = createPublication()
    publication.pullDomainEvents()

    publication.schedule({
      scheduledAt,
      now: new Date('2026-08-21T11:00:00.000Z'),
    })

    expect(publication.status).toBe('SCHEDULED')
    expect(publication.scheduledAt).toEqual(scheduledAt)
    expect(publication.pullDomainEvents()).toEqual([
      expect.objectContaining({
        name: 'publication.scheduled.v1',
        aggregateId: publicationId,
      }),
    ])
  })

  it('과거 시각으로 예약할 수 없고 상태도 변경하지 않는다', () => {
    const publication = createPublication()

    expect(() =>
      publication.schedule({
        scheduledAt: new Date('2026-08-20T10:00:00.000Z'),
        now: createdAt,
      }),
    ).toThrow(ScheduledAtMustBeFutureError)
    expect(publication.status).toBe('DRAFT')
    expect(publication.scheduledAt).toBeNull()
  })

  it('이미 예약된 Publication을 다시 schedule할 수 없다', () => {
    const publication = createPublication()
    publication.schedule({ scheduledAt, now: createdAt })

    expect(() =>
      publication.schedule({
        scheduledAt: new Date('2026-08-23T10:00:00.000Z'),
        now: new Date('2026-08-21T11:00:00.000Z'),
      }),
    ).toThrow(InvalidPublicationStateTransitionError)
    expect(publication.scheduledAt).toEqual(scheduledAt)
  })

  it('DRAFT 상태에서는 발행을 시작할 수 없다', () => {
    expect(() => createPublication().startPublishing({ now: scheduledAt })).toThrow(
      InvalidPublicationStateTransitionError,
    )
  })

  it('예약 시각 이전에는 발행을 시작할 수 없다', () => {
    const publication = createPublication()
    publication.schedule({ scheduledAt, now: createdAt })

    expect(() =>
      publication.startPublishing({ now: new Date('2026-08-22T09:59:59.000Z') }),
    ).toThrow(PublicationNotReadyError)
    expect(publication.status).toBe('SCHEDULED')
  })

  it('예약 시간이 되면 PROCESSING으로 변경할 수 있다', () => {
    const publication = createPublication()
    publication.schedule({ scheduledAt, now: createdAt })
    publication.startPublishing({ now: scheduledAt })

    expect(publication.status).toBe('PROCESSING')
  })

  it('PROCESSING Publication을 성공 처리할 수 있다', () => {
    const publication = createProcessingPublication()

    publication.succeed({
      providerPostId: 'instagram-post-123',
      now: new Date('2026-08-22T10:00:03.000Z'),
    })

    expect(publication.status).toBe('SUCCEEDED')
    expect(publication.providerPostId).toBe('instagram-post-123')
    expect(publication.failureReason).toBeNull()
  })

  it('PROCESSING Publication을 실패 처리할 수 있다', () => {
    const publication = createProcessingPublication()

    publication.fail({
      reason: 'Instagram API timeout',
      now: new Date('2026-08-22T10:00:10.000Z'),
    })

    expect(publication.status).toBe('FAILED')
    expect(publication.failureReason).toBe('Instagram API timeout')
  })

  it('FAILED Publication은 다시 예약할 수 있다', () => {
    const publication = createProcessingPublication()
    publication.fail({ reason: 'Provider timeout', now: new Date('2026-08-22T10:00:10.000Z') })
    const retryAt = new Date('2026-08-22T10:05:00.000Z')

    publication.retry({
      scheduledAt: retryAt,
      now: new Date('2026-08-22T10:00:20.000Z'),
    })

    expect(publication.status).toBe('SCHEDULED')
    expect(publication.scheduledAt).toEqual(retryAt)
    expect(publication.failureReason).toBeNull()
  })

  it('SCHEDULED Publication은 취소할 수 있다', () => {
    const publication = createPublication()
    publication.schedule({ scheduledAt, now: createdAt })
    publication.cancel({ now: new Date('2026-08-21T11:00:00.000Z') })

    expect(publication.status).toBe('CANCELLED')
  })

  it('PROCESSING Publication은 취소할 수 없다', () => {
    const publication = createProcessingPublication()

    expect(() => publication.cancel({ now: new Date('2026-08-22T10:00:01.000Z') })).toThrow(
      InvalidPublicationStateTransitionError,
    )
    expect(publication.status).toBe('PROCESSING')
  })

  it('rehydrate는 Domain Event를 만들지 않는다', () => {
    const publication = Publication.rehydrate({
      id: publicationId,
      workspaceId,
      text: 'Hello',
      status: 'DRAFT',
      scheduledAt: null,
      providerPostId: null,
      failureReason: null,
      createdAt,
      updatedAt: createdAt,
    })

    expect(publication.pullDomainEvents()).toEqual([])
  })

  it('SUCCEEDED인데 providerPostId가 없으면 rehydrate를 거부한다', () => {
    expect(() =>
      Publication.rehydrate({
        id: publicationId,
        workspaceId,
        text: 'Hello',
        status: 'SUCCEEDED',
        scheduledAt,
        providerPostId: null,
        failureReason: null,
        createdAt,
        updatedAt: new Date('2026-08-22T10:00:01.000Z'),
      }),
    ).toThrow('SUCCEEDED publication requires providerPostId')
  })
})
