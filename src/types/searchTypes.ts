export interface SearchEngine {
  init: () => Promise<void>
  search: (
    query: string,
    limit: number,
    offset?: number
  ) => Promise<string[]>
}
