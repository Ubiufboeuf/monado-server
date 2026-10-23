import { db } from '@/config/db'
import type { DatabaseStatements } from '@/types/dbTypes'
import type { GetResult } from '@/types/serviceTypes'
import type { Video } from '@/types/videoTypes'
import { validateCreatorRow } from '@/validations/creatorValidations'
import { validateVideoRow } from '@/validations/videoValidations'

function getVideoStatement (id: string): DatabaseStatements {
  const videoQuery = 'SELECT * FROM videos WHERE id = ?'
  const videoArgs = [id]

  const creatorQuery = 'SELECT * FROM creators WHERE id = (SELECT creator_id FROM videos WHERE id = ?)'
  const creatorArgs = [id]
  
  const stmts = [{ sql: videoQuery, args: videoArgs }, { sql: creatorQuery, args: creatorArgs }]
  
  return stmts
}

export async function getVideoInfo (id: string): Promise<GetResult<Video | undefined>> {
  const stmts = getVideoStatement(id)
  const [videoResult, creatorResult] = await db.batch(stmts)
  const videoRows = videoResult.rows

  if (!videoRows.length) {
    return {
      success: false,
      error: 'No se encontró el video'
    }
  }
  
  const creatorValidation = validateCreatorRow(creatorResult.rows[0])
  if (!creatorValidation.success) {
    console.error(creatorValidation.error)
    throw new Error('Datos del creador del video inválidos')
  }

  const videoValidation = validateVideoRow(videoRows[0], creatorValidation.data)
  if (!videoValidation.success) {
    return {
      success: false,
      error: 'Video inválido'
    }
  }

  const video = videoValidation.data
  
  return {
    success: true,
    data: video
  }
}
