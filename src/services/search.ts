import { SEARCH_ENGINE } from '@/config/search'
import type { SearchEngine } from '@/types/searchTypes'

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

export async function searchVideos (query: string, limit: number) {
  const ids = await searchEngine.search(query, limit)

  // console.log(ids)

  // Recuperar los videos correspondientes desde SQLite,
  // conservando el orden de relevancia.
}
