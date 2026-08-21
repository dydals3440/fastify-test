export type PublicationDomainErrorCode =
  | 'INVALID_PUBLICATION_ID'
  | 'INVALID_WORKSPACE_ID'
  | 'EMPTY_PUBLICATION_TEXT'
  | 'PUBLICATION_TEXT_TOO_LONG'
  | 'INVALID_PUBLICATION_STATE_TRANSITION'
  | 'INVALID_SCHEDULED_AT'
  | 'SCHEDULED_AT_MUST_BE_FUTURE'
  | 'PUBLICATION_NOT_READY'
  | 'EMPTY_PROVIDER_POST_ID'
  | 'EMPTY_PUBLICATION_FAILURE_REASON'
  | 'CORRUPTED_PUBLICATION_STATE'

// Domain은 HTTP를 모름
export abstract class DomainError extends Error {
  abstract readonly code: PublicationDomainErrorCode

  constructor(
    message: string,
    readonly details: Readonly<Record<string, unknown>> = {},
  ) {
    super(message)

    this.name = new.target.name
  }
}

export class InvalidPublicationIdError extends DomainError {
  readonly code = 'INVALID_PUBLICATION_ID'

  constructor(value: string) {
    super('Publication ID is invalid', {
      value,
    })
  }
}

export class InvalidWorkspaceIdError extends DomainError {
  readonly code = 'INVALID_WORKSPACE_ID'

  constructor(value: string) {
    super('Workspace ID is invalid', {
      value,
    })
  }
}

export class EmptyPublicationTextError extends DomainError {
  readonly code = 'EMPTY_PUBLICATION_TEXT'

  constructor() {
    super('Publication text cannot be empty')
  }
}

export class PublicationTextTooLongError extends DomainError {
  readonly code = 'PUBLICATION_TEXT_TOO_LONG'

  constructor(
    readonly actualLength: number,
    readonly maximumLength: number,
  ) {
    super('Publication text is too long', {
      actualLength,
      maximumLength,
    })
  }
}

export class InvalidPublicationStateTransitionError extends DomainError {
  readonly code = 'INVALID_PUBLICATION_STATE_TRANSITION'

  constructor(
    readonly currentStatus: string,
    readonly action: string,
  ) {
    super(`Cannot ${action} publication while status is ${currentStatus}`, {
      currentStatus,
      action,
    })
  }
}

export class InvalidScheduledAtError extends DomainError {
  readonly code = 'INVALID_SCHEDULED_AT'

  constructor() {
    super('Scheduled time is invalid')
  }
}

export class ScheduledAtMustBeFutureError extends DomainError {
  readonly code = 'SCHEDULED_AT_MUST_BE_FUTURE'

  constructor(
    readonly scheduledAt: Date,
    readonly now: Date,
  ) {
    super('Publication must be scheduled in the future', {
      scheduledAt: scheduledAt.toISOString(),
      now: now.toISOString(),
    })
  }
}

export class PublicationNotReadyError extends DomainError {
  readonly code = 'PUBLICATION_NOT_READY'

  constructor(
    readonly scheduledAt: Date,
    readonly now: Date,
  ) {
    super('Publication is not ready to be published yet', {
      scheduledAt: scheduledAt.toISOString(),
      now: now.toISOString(),
    })
  }
}

export class EmptyProviderPostIdError extends DomainError {
  readonly code = 'EMPTY_PROVIDER_POST_ID'

  constructor() {
    super('Provider post ID cannot be empty')
  }
}

export class EmptyPublicationFailureReasonError extends DomainError {
  readonly code = 'EMPTY_PUBLICATION_FAILURE_REASON'

  constructor() {
    super('Publication failure reason cannot be empty')
  }
}

export class CorruptedPublicationStateError extends DomainError {
  readonly code = 'CORRUPTED_PUBLICATION_STATE'

  constructor(reason: string) {
    super(`Stored publication state is invalid: ${reason}`, {
      reason,
    })
  }
}
