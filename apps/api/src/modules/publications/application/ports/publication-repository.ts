import type { PublicationRecord } from '../models/publication-record'

export interface PublicationRepository {
  save(publication: PublicationRecord): Promise<void>

  findAllByWorkspaceId(workspaceId: string): Promise<readonly PublicationRecord[]>
}
