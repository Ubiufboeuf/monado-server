import { DIRECTORIES } from '@/constants/fs'
import { Router } from 'express'
import { resolve } from 'node:path'

export const assetsRouter = Router()

assetsRouter.get('/thumbnails/:vid/:tid', (req, res) => {
  const { vid } = req.params
  let { tid } = req.params

  if (tid === 'default') tid = 'thumbnail.webp'
  
  const thumbnail = `${resolve(DIRECTORIES.THUMBNAILS)}/${vid}/${tid}`
  return res.sendFile(thumbnail)
})

assetsRouter.get('/avatars/:cid', (req, res) => {
  const { cid } = req.params

  const avatar = `${resolve(DIRECTORIES.AVATARS)}/${cid}/avatar.webp`
  return res.sendFile(avatar)
})
