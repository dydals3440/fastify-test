import type { DomainEvent } from './domain-event'

export type PublicationCreatedEvent = DomainEvent<
  'publication.created.v1',
  Readonly<{
    workspaceId: string
  }>
>

export type PublicationScheduledEvent = DomainEvent<
  'publication.scheduled.v1',
  Readonly<{
    scheduledAt: Date
  }>
>

export type PublicationCancelledEvent = DomainEvent<
  'publication.cancelled.v1',
  Readonly<Record<string, never>>
>

export type PublicationPublishingStartedEvent = DomainEvent<
  'publication.started.v1',
  Readonly<{
    scheduledAt: Date
  }>
>

export type PublicationSucceededEvent = DomainEvent<
  'publication.succeeded.v1',
  Readonly<{
    providerPostId: string
  }>
>

export type PublicationFailedEvent = DomainEvent<
  'publication.failed.v1',
  Readonly<{
    reason: string
  }>
>

export type PublicationRetryScheduledEvent = DomainEvent<
  'publication.retry-scheduled.v1',
  Readonly<{
    scheduledAt: Date
  }>
>

export type PublicationDomainEvent =
  | PublicationCreatedEvent
  | PublicationScheduledEvent
  | PublicationCancelledEvent
  | PublicationPublishingStartedEvent
  | PublicationSucceededEvent
  | PublicationFailedEvent
  | PublicationRetryScheduledEvent
