import { db } from '@/config/db'
import { createCursor } from '@/lib/cursor'
import type { RecomendationsCursor } from '@/types/cursorTypes'
import type { Video } from '@/types/videoTypes'
import { validateVideoRow } from '@/validations/videoValidations'
import type { InArgs } from '@libsql/client'

interface GetRecomendationsProps {
  cursor: RecomendationsCursor
  limit: number
  id: string | undefined
}

function getRecomendationsStatements (options: GetRecomendationsProps) {
  const { cursor, id, limit } = options

  const seed = cursor?.seed ?? Math.floor(Math.random() * 2147483648)

  const conditions: string[] = []
  const args: InArgs = [seed, seed]

  if (id) {
    conditions.push('id != ?')
    args.push(id)
  }

  if (cursor?.lastScore !== undefined && cursor.lastId) {
    conditions.push('(score, id) > (?, ?)')
    args.push(cursor.lastScore, cursor.lastId)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const sql = `
    WITH candidates AS (
      SELECT
        v.*,
        c.name AS creator_name,
        c.channelUrl AS creator_channel_url,
        ((v.randomKey | ?) - (v.randomKey & ?)) AS score
      FROM videos v
      INNER JOIN creators c ON v.creator_id = c.id
    )
    SELECT *
    FROM candidates
    ${whereClause}
    ORDER BY score ASC, id ASC
    LIMIT ?
  `

  args.push(limit + 1)

  return {
    seed,
    stmts: { sql, args }
  }
}

export async function getRecomendations (options: GetRecomendationsProps) {
  const { seed, stmts } = getRecomendationsStatements(options)
  const result = await db.execute(stmts)

  const hasMore = result.rows.length > options.limit
  const list = result.rows.slice(0, options.limit)

  const recomendations: Video[] = []

  for (const row of list) {
    const validation = validateVideoRow(row)
    if (!validation.success) continue

    recomendations.push(validation.data)
  }

  const last = list.at(-1)

  return {
    list: recomendations,
    nextCursor: hasMore && last
      ? createCursor({
        seed,
        lastScore: Number(last.score),
        lastId: String(last.id)
      })
      : null
  }
}
