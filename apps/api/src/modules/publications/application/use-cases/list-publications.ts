import type { PublicationRecord } from '../models/publication-record'
import type { PublicationRepository } from '../ports/publication-repository'

export type ListPublicationsQuery = Readonly<{
  workspaceId: string
}>

type Dependencies = Readonly<{
  repository: PublicationRepository
}>

export class ListPublications {
  constructor(private readonly dependencies: Dependencies) {}

  execute(query: ListPublicationsQuery): Promise<readonly PublicationRecord[]> {
    return this.dependencies.repository.findAllByWorkspaceId(query.workspaceId)
  }
}
