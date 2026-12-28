import { Router } from 'express'
import { searchVideos } from '@/services/search'
import { VIDEOS_LIMIT_PER_REQUEST } from '@/constants/api'

export const searchRouter = Router()

searchRouter.get('/', async (req, res) => {
  const { q, limit = '12', cursor } = req.query

  if (typeof q !== 'string' || !q.trim()) {
    return res.status(400).json({ error: 'Consulta de búsqueda inválida' })
  }

  const amount = Number(limit)

  if (!Number.isInteger(amount) || amount <= 0 || amount > VIDEOS_LIMIT_PER_REQUEST) {
    return res.status(400).json({ error: 'Límite inválido' })
  }

  if (cursor !== undefined && typeof cursor !== 'string') {
    return res.status(400).json({ error: 'Cursor inválido' })
  }

  const offset = cursor === undefined || cursor === 'null'
    ? 0
    : Number(cursor)

  if (!Number.isSafeInteger(offset) || offset < 0) {
    return res.status(400).json({ error: 'Cursor inválido' })
  }

  const { videos, nextOffset } = await searchVideos(
    q.trim(),
    amount,
    offset
  )

  return res.json({
    videos,
    nextCursor: nextOffset === null ? null : String(nextOffset)
  })
})
