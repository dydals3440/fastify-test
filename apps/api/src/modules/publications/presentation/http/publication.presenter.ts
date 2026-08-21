import type { PublicationRecord } from '../../application/models/publication-record'

export function toPublicationResponse(publication: PublicationRecord) {
  return {
    id: publication.id,
    workspaceId: publication.workspaceId,
    text: publication.text,
    status: publication.status,
    createdAt: publication.createdAt.toISOString(),
  }
}
