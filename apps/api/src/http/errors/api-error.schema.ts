import { z } from 'zod/v4'

export const validationIssueSchema = z.object({
  path: z.string(),
  message: z.string(),
})

export const apiErrorSchema = z.object({
  statusCode: z.number().int(),

  code: z.string(),

  message: z.string(),

  requestId: z.string(),

  issues: z.array(validationIssueSchema).optional(),
})

export type ApiError = z.output<typeof apiErrorSchema>

z.globalRegistry.add(apiErrorSchema, {
  id: 'ApiError',
})
