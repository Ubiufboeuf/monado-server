import type z from 'zod'
import type { VideoSchema } from '@/schemas/videoSchemas'
import type { VideoRowSchema } from '@/schemas/dbSchemas'

export type VideoRow = z.infer<typeof VideoRowSchema>
export type Video = z.infer<typeof VideoSchema>
