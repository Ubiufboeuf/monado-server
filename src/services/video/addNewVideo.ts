import { connectToDB, db } from '@/config/db'
import type { InArgs } from '@libsql/client'
import { FFmpegAdapter, MediaEngine } from '@yt-dlx/media'
import { MP4BoxAdapter, StreamsEngine } from '@yt-dlx/streams'
import { YtDlpDownloader, YtEngine, type VideoMetadata } from '@yt-dlx/yt'
import { mkdir, rename, rm } from 'node:fs/promises'
import { basename, extname, dirname } from 'node:path'

async function checkVideoInDB (id: string) {
  const result = await db.execute('SELECT id FROM videos WHERE id = ? LIMIT 1', [id]) 
  return result.rows.length > 0
}

async function saveVideoInDB (info: VideoMetadata) {
  if (!info.thumbnail || !info.creatorId || !info.views || !info.uploadDate) {
    throw new Error('Faltan datos necesarios para agregar el video a la BD')
  }
  
  const args: InArgs = [
    info.id,
    info.title,
    info.thumbnail,
    info.creatorId,
    info.duration,
    info.views,
    info.uploadDate
  ]
  
  await db.execute(`
    INSERT
    INTO videos (id, title, thumbnail, creator_id, duration, views, upload_utc_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, args)
}

async function orchestrator (tempDir: string, url: string) {
  const yt = new YtEngine({ adapter: new YtDlpDownloader() })
  const media = new MediaEngine({ adapter: new FFmpegAdapter() })
  const streams = new StreamsEngine({ adapter: new MP4BoxAdapter() })

  const info = await yt.getInfo(url)
  const inDB = await checkVideoInDB(info.id)
  if (inDB) return true
  
  const ytVideoResult = await yt.download(url, '1080p', { newLine: true, cleanOutput: true, outputDir: tempDir, onStdout: (data) => logChunks('video out', data), onStderr: (data) => logChunks('video err', data) })
  const ytAudioResult = await yt.download(url, 'best-audio', { outputDir: tempDir, outputTemplate: 'audio.%(ext)s', onStdout: (data) => logChunks('audio out', data), onStderr: (data) => logChunks('audio err', data) })
  if (!ytVideoResult?.filePath || !ytAudioResult?.filePath) return
 
  const mediaResult = await media.normalize(ytVideoResult.filePath, tempDir, ['1080p', '360p', '144p'], { onStdout: (data) => logChunks('normalize out', data), onStderr: (data) => logChunks('normalize err', data) })
  if (!mediaResult.outputFiles.length) return

  const files = [...mediaResult.outputFiles, ytAudioResult.filePath]
  const streamsResult = await streams.fragment(
    files.map((file) => {
      const ext = extname(file)
      const slug = basename(file, ext)
      return { path: file, res: slug }
    }),
    `${tempDir}/streams`
  )

  await saveVideoInDB(info)
  return dirname(streamsResult.outputManifest)
}

export async function addNewVideo (url: string) {
  let ytId
  try {
    const _url = new URL(url)
    ytId = _url.searchParams.get('v')
  } catch {/* empty */}

  if (!ytId) return undefined

  const tempDir = `temp/${ytId}-${crypto.randomUUID()}`
  const destination = `public/streams/${ytId}`

  try {
    await mkdir(tempDir, { recursive: true })
    await mkdir(dirname(destination), { recursive: true })

    const streamsResult = await orchestrator(tempDir, url)
    if (!streamsResult) return

    if (typeof streamsResult === 'string') {
      await rename(streamsResult, destination)
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true }) 
  }

  return destination
}

await connectToDB()
const result = await addNewVideo('https://www.youtube.com/watch?v=mXpWhmJXV0o')
console.log(result)

function logChunks (type: string, data: string) {
  console.log(type, data)
}
