import type { Publication } from '../../domain/entities/publication'

export interface PublicationRepository {
  save(publication: Publication): Promise<void>

  findById(publicationId: string): Promise<Publication | null>

  findAllByWorkspaceId(workspaceId: string): Promise<readonly Publication[]>
}
