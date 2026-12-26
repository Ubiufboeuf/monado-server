import { db } from '@/config/db'
import { createCursor } from '@/lib/cursor'
import type { Cursor } from '@/types/cursorTypes'
import type { Video } from '@/types/videoTypes'
import { validateVideoRow } from '@/validations/videoValidations'
import type { InArgs } from '@libsql/client'

interface GetRecomendationsProps {
  cursor: Cursor
  limit: number
  id: string | undefined
}

function getRecomendationsStatements (options: GetRecomendationsProps) {
  const { cursor, id, limit } = options

  const conditions: string[] = []
  const args: InArgs = []

  if (cursor?.lastId) {
    conditions.push('v.id > ?')
    args.push(cursor.lastId)
  }

  if (id) {
    conditions.push('v.id != ?')
    args.push(id)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const sql = `
    SELECT
      v.*,
      c.name AS creator_name,
      c.channelUrl AS creator_channel_url
    FROM videos v
    INNER JOIN creators c ON v.creator_id = c.id
    ${whereClause}
    ORDER BY v.id ASC
    LIMIT ?
  `

  args.push(limit + 1)

  return { sql, args }
}

export async function getRecomendations ({ cursor, id, limit }: GetRecomendationsProps) {
  const stmts = getRecomendationsStatements({ cursor, id, limit })
  const result = await db.execute(stmts)

  const hasMore = result.rows.length > limit
  const list = result.rows.slice(0, limit)

  const recomendations: Video[] = []

  for (const row of list) {
    const videoValidation = validateVideoRow(row)
    if (!videoValidation.success) continue

    recomendations.push(videoValidation.data)
  }

  return {
    list: recomendations,
    nextCursor: hasMore
      ? createCursor({ lastId: String(list.at(-1)?.id) })
      : null
  }
}
