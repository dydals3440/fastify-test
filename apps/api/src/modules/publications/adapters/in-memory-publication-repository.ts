import { Publication, type PublicationSnapshot } from '../domain/entities/publication'

import type { PublicationRepository } from '../application/ports/publication-repository'

function cloneSnapshot(snapshot: PublicationSnapshot): PublicationSnapshot {
  return {
    ...snapshot,

    scheduledAt: snapshot.scheduledAt === null ? null : new Date(snapshot.scheduledAt),

    createdAt: new Date(snapshot.createdAt),

    updatedAt: new Date(snapshot.updatedAt),
  }
}

export class InMemoryPublicationRepository implements PublicationRepository {
  private readonly store = new Map<string, PublicationSnapshot>()

  async save(publication: Publication): Promise<void> {
    this.store.set(publication.id, cloneSnapshot(publication.toSnapshot()))
  }

  async findById(publicationId: string): Promise<Publication | null> {
    const snapshot = this.store.get(publicationId)

    if (!snapshot) {
      return null
    }

    return Publication.rehydrate(cloneSnapshot(snapshot))
  }

  async findAllByWorkspaceId(workspaceId: string): Promise<readonly Publication[]> {
    return [...this.store.values()]
      .filter((snapshot) => snapshot.workspaceId === workspaceId)
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
      .map((snapshot) => Publication.rehydrate(cloneSnapshot(snapshot)))
  }
}
