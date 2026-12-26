import type { Cursor, RecomendationsCursor } from '@/types/cursorTypes'

export function createCursor (cursor: Partial<Cursor> & Partial<RecomendationsCursor> = {}) {
  return {
    lastId: cursor.lastId,
    lastScore: cursor.lastScore,
    seed: cursor.seed
  }
}

export function cursorFromBase64 (cursor: string) {
  const decodedCursor = Buffer.from(cursor, 'base64url').toString('utf8')
  const currentCursor = JSON.parse(decodedCursor)
  return createCursor({ lastId: currentCursor?.lastId })
}

export function cursorToBase64 (cursor: Cursor) {
  const json = JSON.stringify(cursor)
  return Buffer.from(json, 'utf8').toString('base64url')
}
