import {
  CorruptedPublicationStateError,
  EmptyProviderPostIdError,
  EmptyPublicationFailureReasonError,
  InvalidPublicationStateTransitionError,
  InvalidScheduledAtError,
  PublicationNotReadyError,
  ScheduledAtMustBeFutureError,
} from '../errors/publication.error'

import type { PublicationDomainEvent } from '../events/publication.events'

import { PublicationId } from '../value-objects/publication-id'
import { PublicationText } from '../value-objects/publication-text'
import { WorkspaceId } from '../value-objects/workspace-id'

export type PublicationStatus =
  'DRAFT' | 'SCHEDULED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'

type PublicationState = {
  id: PublicationId

  workspaceId: WorkspaceId

  text: PublicationText

  status: PublicationStatus

  scheduledAt: Date | null

  providerPostId: string | null

  failureReason: string | null

  createdAt: Date

  updatedAt: Date
}

export type PublicationSnapshot = Readonly<{
  id: string

  workspaceId: string

  text: string

  status: PublicationStatus

  scheduledAt: Date | null

  providerPostId: string | null

  failureReason: string | null

  createdAt: Date

  updatedAt: Date
}>

type CreatePublicationInput = Readonly<{
  id: string

  workspaceId: string

  text: string

  now: Date
}>

export class Publication {
  private readonly domainEvents: PublicationDomainEvent[] = []

  private constructor(private readonly state: PublicationState) {}

  static create(input: CreatePublicationInput): Publication {
    const publication = new Publication({
      id: PublicationId.create(input.id),

      workspaceId: WorkspaceId.create(input.workspaceId),

      text: PublicationText.create(input.text),

      status: 'DRAFT',

      scheduledAt: null,

      providerPostId: null,

      failureReason: null,

      createdAt: new Date(input.now),

      updatedAt: new Date(input.now),
    })

    publication.record({
      name: 'publication.created.v1',

      aggregateType: 'Publication',

      aggregateId: publication.id,

      occurredAt: new Date(input.now),

      payload: {
        workspaceId: publication.workspaceId,
      },
    })

    return publication
  }

  static rehydrate(snapshot: PublicationSnapshot): Publication {
    Publication.assertSnapshotConsistency(snapshot)

    return new Publication({
      id: PublicationId.create(snapshot.id),

      workspaceId: WorkspaceId.create(snapshot.workspaceId),

      text: PublicationText.create(snapshot.text),

      status: snapshot.status,

      scheduledAt: snapshot.scheduledAt === null ? null : new Date(snapshot.scheduledAt),

      providerPostId: snapshot.providerPostId,

      failureReason: snapshot.failureReason,

      createdAt: new Date(snapshot.createdAt),

      updatedAt: new Date(snapshot.updatedAt),
    })
  }

  get id(): string {
    return this.state.id.value
  }

  get workspaceId(): string {
    return this.state.workspaceId.value
  }

  get text(): string {
    return this.state.text.value
  }

  get status(): PublicationStatus {
    return this.state.status
  }

  get scheduledAt(): Date | null {
    return this.state.scheduledAt === null ? null : new Date(this.state.scheduledAt)
  }

  get providerPostId(): string | null {
    return this.state.providerPostId
  }

  get failureReason(): string | null {
    return this.state.failureReason
  }

  get createdAt(): Date {
    return new Date(this.state.createdAt)
  }

  get updatedAt(): Date {
    return new Date(this.state.updatedAt)
  }

  schedule(
    input: Readonly<{
      scheduledAt: Date
      now: Date
    }>,
  ): void {
    this.assertStatus(['DRAFT'], 'schedule')

    this.assertValidScheduleTime(input.scheduledAt, input.now)

    this.state.status = 'SCHEDULED'

    this.state.scheduledAt = new Date(input.scheduledAt)

    this.state.updatedAt = new Date(input.now)

    this.state.failureReason = null

    this.record({
      name: 'publication.scheduled.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {
        scheduledAt: new Date(input.scheduledAt),
      },
    })
  }

  cancel(
    input: Readonly<{
      now: Date
    }>,
  ): void {
    this.assertStatus(['SCHEDULED'], 'cancel')

    this.state.status = 'CANCELLED'

    this.state.updatedAt = new Date(input.now)

    this.record({
      name: 'publication.cancelled.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {},
    })
  }

  startPublishing(
    input: Readonly<{
      now: Date
    }>,
  ): void {
    this.assertStatus(['SCHEDULED'], 'start publishing')

    const scheduledAt = this.state.scheduledAt

    if (scheduledAt === null) {
      throw new CorruptedPublicationStateError('SCHEDULED publication has no scheduledAt')
    }

    if (input.now.getTime() < scheduledAt.getTime()) {
      throw new PublicationNotReadyError(scheduledAt, input.now)
    }

    this.state.status = 'PROCESSING'

    this.state.updatedAt = new Date(input.now)

    this.record({
      name: 'publication.started.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {
        scheduledAt: new Date(scheduledAt),
      },
    })
  }

  succeed(
    input: Readonly<{
      providerPostId: string
      now: Date
    }>,
  ): void {
    this.assertStatus(['PROCESSING'], 'mark as succeeded')

    const providerPostId = input.providerPostId.trim()

    if (providerPostId.length === 0) {
      throw new EmptyProviderPostIdError()
    }

    this.state.status = 'SUCCEEDED'

    this.state.providerPostId = providerPostId

    this.state.failureReason = null

    this.state.updatedAt = new Date(input.now)

    this.record({
      name: 'publication.succeeded.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {
        providerPostId,
      },
    })
  }

  fail(
    input: Readonly<{
      reason: string
      now: Date
    }>,
  ): void {
    this.assertStatus(['PROCESSING'], 'mark as failed')

    const reason = input.reason.trim()

    if (reason.length === 0) {
      throw new EmptyPublicationFailureReasonError()
    }

    this.state.status = 'FAILED'

    this.state.failureReason = reason

    this.state.updatedAt = new Date(input.now)

    this.record({
      name: 'publication.failed.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {
        reason,
      },
    })
  }

  retry(
    input: Readonly<{
      scheduledAt: Date
      now: Date
    }>,
  ): void {
    this.assertStatus(['FAILED'], 'retry')

    this.assertValidScheduleTime(input.scheduledAt, input.now)

    this.state.status = 'SCHEDULED'

    this.state.scheduledAt = new Date(input.scheduledAt)

    this.state.failureReason = null

    this.state.updatedAt = new Date(input.now)

    this.record({
      name: 'publication.retry-scheduled.v1',

      aggregateType: 'Publication',

      aggregateId: this.id,

      occurredAt: new Date(input.now),

      payload: {
        scheduledAt: new Date(input.scheduledAt),
      },
    })
  }

  pullDomainEvents(): readonly PublicationDomainEvent[] {
    const events = [...this.domainEvents]

    this.domainEvents.length = 0

    return events
  }

  toSnapshot(): PublicationSnapshot {
    return Object.freeze({
      id: this.id,

      workspaceId: this.workspaceId,

      text: this.text,

      status: this.status,

      scheduledAt: this.state.scheduledAt === null ? null : new Date(this.state.scheduledAt),

      providerPostId: this.providerPostId,

      failureReason: this.failureReason,

      createdAt: new Date(this.state.createdAt),

      updatedAt: new Date(this.state.updatedAt),
    })
  }

  private record(event: PublicationDomainEvent): void {
    this.domainEvents.push(event)
  }

  private assertStatus(allowedStatuses: readonly PublicationStatus[], action: string): void {
    if (!allowedStatuses.includes(this.state.status)) {
      throw new InvalidPublicationStateTransitionError(this.state.status, action)
    }
  }

  private assertValidScheduleTime(scheduledAt: Date, now: Date): void {
    if (Number.isNaN(scheduledAt.getTime())) {
      throw new InvalidScheduledAtError()
    }

    if (scheduledAt.getTime() <= now.getTime()) {
      throw new ScheduledAtMustBeFutureError(scheduledAt, now)
    }
  }

  private static assertSnapshotConsistency(snapshot: PublicationSnapshot): void {
    if (snapshot.status === 'SCHEDULED' && snapshot.scheduledAt === null) {
      throw new CorruptedPublicationStateError('SCHEDULED publication requires scheduledAt')
    }

    if (snapshot.status === 'PROCESSING' && snapshot.scheduledAt === null) {
      throw new CorruptedPublicationStateError('PROCESSING publication requires scheduledAt')
    }

    if (snapshot.status === 'SUCCEEDED' && !snapshot.providerPostId) {
      throw new CorruptedPublicationStateError('SUCCEEDED publication requires providerPostId')
    }

    if (snapshot.status === 'FAILED' && !snapshot.failureReason) {
      throw new CorruptedPublicationStateError('FAILED publication requires failureReason')
    }
  }
}
