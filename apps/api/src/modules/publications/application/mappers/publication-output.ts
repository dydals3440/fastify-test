// Domain Aggregate -> Application Output -> Presentation Presenter -> HTTP Response
import type { Publication, PublicationStatus } from '../../domain/entities/publication'

export type PublicationOutput = Readonly<{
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

export function toPublicationOutput(publication: Publication): PublicationOutput {
  return {
    id: publication.id,

    workspaceId: publication.workspaceId,

    text: publication.text,

    status: publication.status,

    scheduledAt: publication.scheduledAt,

    providerPostId: publication.providerPostId,

    failureReason: publication.failureReason,

    createdAt: publication.createdAt,

    updatedAt: publication.updatedAt,
  }
}
