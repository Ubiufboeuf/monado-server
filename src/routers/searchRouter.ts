import { Router } from 'express'
import { searchVideos } from '@/services/search'
import { VIDEOS_LIMIT_PER_REQUEST } from '@/constants/api'

export const searchRouter = Router()

searchRouter.get('/', async (req, res) => {
  const { q, limit = '12' } = req.query

  if (typeof q !== 'string' || !q.trim()) {
    return res.status(400).json({ error: 'Consulta de búsqueda inválida' })
  }

  const amount = Number(limit)

  if (!Number.isInteger(amount) || amount <= 0 || amount > VIDEOS_LIMIT_PER_REQUEST) {
    return res.status(400).json({ error: 'Límite inválido' })
  }

  const videos = await searchVideos(q.trim(), amount)

  return res.json({ videos })
})
