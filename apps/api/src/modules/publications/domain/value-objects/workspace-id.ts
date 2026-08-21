import { InvalidWorkspaceIdError } from '../errors/publication.error'
import { isUuid } from './uuid'

export class WorkspaceId {
  private constructor(readonly value: string) {}

  static create(value: string): WorkspaceId {
    const normalized = value.trim().toLowerCase()

    if (!isUuid(normalized)) {
      throw new InvalidWorkspaceIdError(value)
    }

    return new WorkspaceId(normalized)
  }

  equals(other: WorkspaceId): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
