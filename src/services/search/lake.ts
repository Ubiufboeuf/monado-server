import { db } from '@/config/db'
import { createLake } from '@mangufaf/lake'
import type { SearchEngine } from '@/types/searchTypes'

interface SearchDocument {
  id: string
  title: string
  creator: string
}

let engine: ReturnType<typeof createLake<SearchDocument>>

export const lake: SearchEngine = {
  async init () {
    const result = await db.execute(`
      SELECT
        videos.id,
        videos.title,
        creators.name AS creator
      FROM videos
      INNER JOIN creators ON creators.id = videos.creator_id
    `)

    const items = result.rows.map(row => ({
      id: String(row.id),
      title: String(row.title),
      creator: String(row.creator)
    }))

    engine = createLake<SearchDocument>({
      indexed: [{ origin: 'videos', items }],
      precision: 'relaxed',
      fields: ['title', 'creator'],
      weights: {
        id: 50,
        title: 10,
        creator: 5
      }
    })
  },

  async search (query, limit) {
    if (!engine) throw new Error('Lake is not initialized')

    const results = await engine.query(query, { limit })

    return results.map(({ item }) => item.id)
  }
}
