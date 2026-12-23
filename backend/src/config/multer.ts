import multer from 'multer'
import { mkdirSync } from 'fs'
import os from 'os'
import path from 'path'

const uploadDirectory = process.env.VERCEL
  ? path.join(os.tmpdir(), 'studyflow-uploads')
  : path.resolve(process.cwd(), 'uploads')

mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory)
  },

  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9)

    cb(null, uniqueName + path.extname(file.originalname))
  }
})

const upload = multer({
  storage
})

export default upload
