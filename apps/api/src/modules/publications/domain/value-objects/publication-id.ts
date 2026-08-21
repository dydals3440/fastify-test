import { InvalidPublicationIdError } from '../errors/publication.error'
import { isUuid } from './uuid'

export class PublicationId {
  private constructor(readonly value: string) {}

  static create(value: string): PublicationId {
    const normalized = value.trim().toLowerCase()

    if (!isUuid(normalized)) {
      throw new InvalidPublicationIdError(value)
    }

    return new PublicationId(normalized)
  }

  equals(other: PublicationId): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
