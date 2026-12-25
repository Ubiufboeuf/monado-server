import type { Cursor } from '@/types/cursorTypes'

export function createCursor ({ lastId = null }: { lastId?: string | null } = {}) {
  return { lastId }
}

export function cursorFromBase64 (cursor: string) {
  const decodedCursor = Buffer.from(cursor, 'base64url').toString('utf8')
  console.log(decodedCursor)
  const currentCursor = JSON.parse(decodedCursor)
  return createCursor({ lastId: currentCursor?.lastId })
}

export function cursorToBase64 (cursor: Cursor) {
  const json = JSON.stringify(cursor)
  return Buffer.from(json, 'utf8').toString('base64url')
}
