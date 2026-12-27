import { db } from '@/config/db'
import { SEARCH_ENGINE } from '@/config/search'
import type { SearchEngine } from '@/types/searchTypes'
import { validateVideoRow } from '@/validations/videoValidations'

async function loadSearchEngine (): Promise<SearchEngine> {
  switch (SEARCH_ENGINE) {
    case 'fts5':
      return (await import('./search/fts5')).fts5

    case 'lake':
      return (await import('./search/lake')).lake
  }
}

export const searchEngine = await loadSearchEngine()

export async function initSearch () {
  await searchEngine.init()
}

export async function searchVideos (
  query: string,
  limit: number,
  offset = 0
) {
  if (!query.trim() || limit <= 0) {
    return { videos: [], nextOffset: null }
  }

  const results = await searchEngine.search(
    query,
    limit + 1,
    offset
  )

  const hasMore = results.length > limit
  const ids = results.slice(0, limit)

  if (!ids.length) {
    return { videos: [], nextOffset: null }
  }

  const placeholders = ids.map(() => '?').join(', ')

  const result = await db.execute({
    sql: `
      SELECT
        videos.*,
        creators.name AS creator_name,
        creators.channelUrl AS creator_channel_url
      FROM videos
      INNER JOIN creators ON creators.id = videos.creator_id
      WHERE videos.id IN (${placeholders})
    `,
    args: ids
  })

  const rows = new Map(
    result.rows.map(row => [String(row.id), row])
  )

  const videos = ids.flatMap(id => {
    const row = rows.get(id)
    if (!row) return []

    const video = validateVideoRow(row)

    return video.success ? [video.data] : []
  })

  return {
    videos,
    nextOffset: hasMore ? offset + limit : null
  }
}
