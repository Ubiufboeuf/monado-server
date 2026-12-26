export interface Cursor {
  lastId: string | null
}

export interface RecomendationsCursor {
  seed: number
  lastScore?: number
  lastId?: string
}
