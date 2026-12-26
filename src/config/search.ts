import { z } from 'zod'

const SearchEngineSchema = z.enum(['fts5', 'lake'])

export const SEARCH_ENGINE = SearchEngineSchema.parse(
  process.env.SEARCH_ENGINE ?? 'fts5'
)
