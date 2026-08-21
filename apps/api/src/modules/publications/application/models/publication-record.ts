export type PublicationStatus = 'DRAFT'

export type PublicationRecord = Readonly<{
  id: string
  workspaceId: string
  text: string
  status: PublicationStatus
  createdAt: Date
}>
