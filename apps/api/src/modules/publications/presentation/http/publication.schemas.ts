import { z } from 'zod/v4'

export const publicationStatusSchema = z.enum(['DRAFT'])

export const publicationResponseSchema = z.object({
  id: z.uuid().describe('Publication ID'),

  workspaceId: z.uuid().describe('Workspace ID'),

  text: z.string().describe('게시물 본문'),

  status: publicationStatusSchema,

  createdAt: z.iso.datetime().describe('게시물 생성 시각'),
})

export const createPublicationBodySchema = z.object({
  workspaceId: z.uuid().describe('게시물을 생성할 Workspace ID'),

  text: z
    .string()
    .trim()
    .min(1, '게시물 내용은 비어 있을 수 없습니다.')
    .max(2_200, '게시물 내용은 2,200자를 초과할 수 없습니다.')
    .describe('게시물 본문'),
})

export const listPublicationsQuerySchema = z.object({
  workspaceId: z.uuid().describe('조회할 Workspace ID'),
})

export const listPublicationsResponseSchema = z.object({
  items: z.array(publicationResponseSchema),
})

z.globalRegistry.add(publicationResponseSchema, {
  id: 'Publication',
})

z.globalRegistry.add(createPublicationBodySchema, {
  id: 'CreatePublicationBody',
})

z.globalRegistry.add(listPublicationsResponseSchema, {
  id: 'PublicationList',
})
