import { corsMiddleware } from '@/config/cors'
import { PORT } from '@/constants/env'
import { videoRouter } from '@/routers/videoRouter'
import { recomendationsRouter } from '@/routers/recomendationsRouter'
import express from 'express'
import { getErrorsDetails } from '@/errors'
import { connectToDB } from '@/config/db'
import { createServer as createHttpsServer } from 'node:https'
import { createServer as createHttpServer } from 'node:http'
import { createServerOptions } from '@/config/https'
import { assetsRouter } from '@/routers/assetsRouter'
import { searchRouter } from '@/routers/searchRouter'
import { initSearch } from '@/services/search'

async function main () {
  try {
    await connectToDB()
  } catch (err) {
    const error = getErrorsDetails(err)
    console.error(`${error.message} ${error.cause ? `(${error.cause})` : ''}`)
    return
  }
  
  const isDev = process.env.NODE_ENV === 'development'
  const app = express()
  
  app.disable('x-powered-by')
  app.use(corsMiddleware())
  
  app.use('/', assetsRouter)
  app.use('/video', videoRouter)
  app.use('/recomendations', recomendationsRouter)
  app.use('/search', searchRouter)

  await initSearch()

  app.use((_, res) => res.status(404).end())

  const server = isDev
    ? createHttpsServer(createServerOptions(), app)
    : createHttpServer(app)

  
  server.listen(Number(PORT), '0.0.0.0', () =>
    console.log(`Servidor ${isDev ? 'HTTPS' : 'HTTP'} levantado en el puerto :${PORT}`)
  )
}

await main()
