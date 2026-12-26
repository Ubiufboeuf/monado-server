import type { SearchEngine } from '@/types/searchTypes'

export const lake: SearchEngine = {
  async init () {
    // Recuperar e indexar los campos necesarios.
  },

  async search (query, limit) {
    // Consultar Lake y devolver los IDs por relevancia.
    return []
  }
}
