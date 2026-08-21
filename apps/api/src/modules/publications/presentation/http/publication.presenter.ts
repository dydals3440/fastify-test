import type { PublicationOutput } from '../../application/mappers/publication-output'

export function toPublicationResponse(publication: PublicationOutput) {
  return {
    id: publication.id,

    workspaceId: publication.workspaceId,

    text: publication.text,

    status: publication.status,

    // Date -> ISO String
    // Domain에서 toISOString()을 하는 것이 아님 HTTP 표현 방식은, Presentation의 책임
    scheduledAt: publication.scheduledAt?.toISOString() ?? null,

    providerPostId: publication.providerPostId,

    failureReason: publication.failureReason,

    createdAt: publication.createdAt.toISOString(),

    updatedAt: publication.updatedAt.toISOString(),
  }
}
