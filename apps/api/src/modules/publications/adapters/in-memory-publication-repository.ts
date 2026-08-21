import type { PublicationRecord } from '../application/models/publication-record'
import type { PublicationRepository } from '../application/ports/publication-repository'

export class InMemoryPublicationRepository implements PublicationRepository {
  private readonly publications = new Map<string, PublicationRecord>()

  async save(publication: PublicationRecord): Promise<void> {
    this.publications.set(publication.id, publication)
  }

  async findAllByWorkspaceId(workspaceId: string): Promise<readonly PublicationRecord[]> {
    return [...this.publications.values()]
      .filter((publication) => publication.workspaceId === workspaceId)
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
  }
}
