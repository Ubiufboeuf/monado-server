import { db } from '@/config/db'
import type { SearchEngine } from '@/types/searchTypes'

export const fts5: SearchEngine = {
  async init () {
    await db.execute('SELECT id FROM videos_fts LIMIT 1')
  },

  async search (query, limit) {
    const result = await db.execute({
      sql: `
        SELECT id
        FROM videos_fts
        WHERE videos_fts MATCH ?
        ORDER BY bm25(videos_fts, 0, 10, 5)
        LIMIT ?
      `,
      args: [query, limit]
    })

    return result.rows.map(row => String(row.id))
  }
}
