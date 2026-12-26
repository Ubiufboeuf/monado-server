import { createCursor, cursorFromBase64, cursorToBase64 } from '@/lib/cursor'
import { getRecomendations } from '@/services/video/recomendations'
import type { Cursor } from '@/types/cursorTypes'
import { Router } from 'express'

export const recomendationsRouter = Router()

const parseNullish = (data: string | undefined) => (data === 'null' || data === 'undefined') ? undefined : data

recomendationsRouter.get('/', async (req, res) => {
  const { query } = req

  const limit = Number(query.limit ?? 1)
  const skip = parseNullish(query.skip?.toString())
  const requestCursor = parseNullish(query.cursor?.toString())
  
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
    
  const { list, nextCursor } = await getRecomendations({ cursor, id: skip, limit })
  
  return res.json({
    videos: list,
    nextCursor: nextCursor
      ? cursorToBase64(nextCursor)
      : null
  })
})

