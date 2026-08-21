import { EmptyPublicationTextError, PublicationTextTooLongError } from '../errors/publication.error'

const MAX_PUBLICATION_TEXT_LENGTH = 2_200

export class PublicationText {
  private constructor(readonly value: string) {}

  static create(value: string): PublicationText {
    const normalized = value.trim()

    if (normalized.length === 0) {
      throw new EmptyPublicationTextError()
    }

    if (normalized.length > MAX_PUBLICATION_TEXT_LENGTH) {
      throw new PublicationTextTooLongError(normalized.length, MAX_PUBLICATION_TEXT_LENGTH)
    }

    return new PublicationText(normalized)
  }

  equals(other: PublicationText): boolean {
    return this.value === other.value
  }

  toString(): string {
    return this.value
  }
}
