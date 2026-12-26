import { createClient, type Client } from '@libsql/client'
import { TURSO_AUTH_TOKEN, TURSO_DATABASE_URL } from '@/constants/db'
import { DB, LOCAL_DATABASE_URL } from '@/constants/env'

export let db: Client

export async function connectToDB () {
  if (DB === 'local') {
    if (!LOCAL_DATABASE_URL) throw new Error('Falta especificar la URL local de la BD')

    db = createClient({ url: LOCAL_DATABASE_URL })
    
    return await checkIfConnectedToDB(db)
  }
  
  if (!TURSO_DATABASE_URL) {
    throw new Error('No se pudo conectar a la base de datos', { cause: 'URL DB es \'undefined\'' })
  }

  db = createClient({
    url: TURSO_DATABASE_URL,
    authToken: TURSO_AUTH_TOKEN
  })

  await checkIfConnectedToDB(db)
}

async function checkIfConnectedToDB (db: Client) {
  try {
    await db.execute('PRAGMA foreign_keys = ON;')
  } catch (error) {
    if (error instanceof Error && error.cause === 'SCHEMA_NOT_FOUND') throw error
    
    throw new Error('No se pudo conectar a la base de datos', { cause: error })
  }
}
