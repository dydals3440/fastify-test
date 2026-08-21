// Publication이 존재하지만 상태가 잘못됨 => Domain Error
// Publication 자체를 Repository에서 못 찾음 => Application Error
export class PublicationNotFoundError extends Error {
  readonly code = 'PUBLICATION_NOT_FOUND'

  constructor(readonly publicationId: string) {
    super(`Publication not found: ${publicationId}`)

    this.name = 'PublicationNotFoundError'
  }
}
