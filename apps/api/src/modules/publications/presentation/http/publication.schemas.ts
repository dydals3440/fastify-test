import { z } from 'zod/v4'

export const publicationStatusSchema = z.enum([
  'DRAFT',
  'SCHEDULED',
  'PROCESSING',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
])

export const publicationResponseSchema = z.object({
  id: z.uuid(),

  workspaceId: z.uuid(),

  text: z.string(),

  status: publicationStatusSchema,

  scheduledAt: z.iso.datetime().nullable(),

  providerPostId: z.string().nullable(),

  failureReason: z.string().nullable(),

  createdAt: z.iso.datetime(),

  updatedAt: z.iso.datetime(),
})

export const createPublicationBodySchema = z.object({
  workspaceId: z.uuid(),

  text: z.string().trim().min(1).max(2_200),
})

export const publicationIdParamsSchema = z.object({
  publicationId: z.uuid(),
})

export const schedulePublicationBodySchema = z.object({
  scheduledAt: z.iso.datetime(),
})

export const listPublicationsQuerySchema = z.object({
  workspaceId: z.uuid(),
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
