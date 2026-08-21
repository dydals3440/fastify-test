import { toPublicationOutput, type PublicationOutput } from '../mappers/publication-output'

import type { PublicationRepository } from '../ports/publication-repository'

export type ListPublicationsQuery = Readonly<{
  workspaceId: string
}>

type Dependencies = Readonly<{
  repository: PublicationRepository
}>

export class ListPublications {
  constructor(private readonly dependencies: Dependencies) {}

  async execute(query: ListPublicationsQuery): Promise<readonly PublicationOutput[]> {
    const publications = await this.dependencies.repository.findAllByWorkspaceId(query.workspaceId)

    return publications.map(toPublicationOutput)
  }
}
