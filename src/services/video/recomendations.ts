import { db } from '@/config/db'
import { createCursor } from '@/lib/cursor'
import { shuffle } from '@/lib/shuffle'
import type { Cursor } from '@/types/cursorTypes'
import type { DatabaseStatements } from '@/types/dbTypes'
import type { Video } from '@/types/videoTypes'
import { validateCreatorRow } from '@/validations/creatorValidations'
import { validateVideoRow } from '@/validations/videoValidations'

export async function getRecomendationsByCursor (cursor: Cursor, limit: number) {
  const result = await db.execute({
    sql: `
      SELECT
        v.*,
        c.name AS creator_name,
        c.channelUrl AS creator_channel_url
      FROM videos v
      INNER JOIN creators c ON v.creator_id = c.id
      WHERE (? IS NULL OR v.id > ?)
      ORDER BY v.id ASC
      LIMIT ?
    `,
    args: [cursor.lastId, cursor.lastId, limit + 1]
  })

  const hasMore = result.rows.length > limit
  const list = result.rows.slice(0, limit)

  const recomendations: Video[] = []

  for (const row of list) {
    const videoValidation = validateVideoRow(row)
    if (!videoValidation.success) continue

    recomendations.push(videoValidation.data)
  }

  shuffle(recomendations)

  return {
    list: recomendations,
    nextCursor: hasMore
      ? createCursor({ lastId: String(list.at(-1)?.id) })
      : null
  }
}

function getRecomendationsStatements (id: string): DatabaseStatements {
  const videosQuery = 'SELECT * FROM videos WHERE id != ?'
  const videosArgs = [id]

  const creatorQuery = 'SELECT * FROM creators WHERE id = (SELECT creator_id FROM videos WHERE id = ?)'
  const creatorArgs = [id]
  
  const stmts = [{ sql: videosQuery, args: videosArgs }, { sql: creatorQuery, args: creatorArgs }]
  
  return stmts
}

export async function getRecomendationsById (id: string): Promise<Video[]> {
  const stmts = getRecomendationsStatements(id)
  const [videosResult, creatorResult] = await db.batch(stmts)
  const recomendations: Video[] = []

  const creatorValidation = validateCreatorRow(creatorResult.rows[0])
  if (!creatorValidation.success) {
    console.error(creatorValidation.error)
    throw new Error('Datos del creador del video inválidos')
  }
  
  for (const row of videosResult.rows) {
    const videoValidation = validateVideoRow(row, creatorValidation.data)
    if (!videoValidation.success) {
      console.log(videoValidation.error)
      continue
    }

    recomendations.push(videoValidation.data)
  }
  
  return recomendations
}
