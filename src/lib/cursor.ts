export function createCursor ({ lastId = null }: { lastId?: string | null } = {}) {
  return { lastId }
}

export function cursorFromBase64 (cursor: string) {
  const decodedCursor = Buffer.from(cursor, 'base64url').toString('utf8')
  const currentCursor = JSON.parse(decodedCursor)
  return createCursor({ lastId: currentCursor?.lastId })
}
