export interface SearchEngine {
  init: () => Promise<void>
  search: (query: string, limit: number) => Promise<string[]>
}
