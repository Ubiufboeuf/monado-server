import { createCursor, cursorFromBase64 } from '@/lib/cursor'
import { getRecomendationsById, getVideosByCursor } from '@/services/video/recomendations'
import type { Cursor } from '@/types/cursorTypes'
import { Router } from 'express'

export const recomendationsRouter = Router()

recomendationsRouter.get('/', async (req, res) => {
  const { query } = req

  const limit = Number(query.limit ?? 1)
  let requestCursor = query.cursor

  if (requestCursor === 'null') {
    requestCursor = undefined
  }

  let cursor: Cursor

  try {
    cursor = requestCursor
      ? cursorFromBase64(JSON.stringify(query.cursor))
      : createCursor()
  } catch (err) {
    console.error(err)
    return res
      .status(500)
      .json({ error: 'Hubo un error manejando el cursor' })
  }
    
  const result = await getVideosByCursor(cursor, limit)

  console.log(result)
})

recomendationsRouter.get('/:id', async (req, res) => {
  const { id } = req.params
  const recomendations = await getRecomendationsById(id)
  res.json(recomendations)
})
