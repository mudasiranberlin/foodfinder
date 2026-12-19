import multer from 'multer';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { isCloudinaryConfigured } from '../services/cloudinary.js';

const uploadDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

function fileFilter(_req, file, cb) {
  if (!allowed.has(file.mimetype)) {
    return cb(new Error('Only JPEG, PNG, WebP and GIF images are allowed'));
  }
  cb(null, true);
}

const maxMb = Number(process.env.UPLOAD_MAX_MB || 5);

export const upload = multer({
  storage: isCloudinaryConfigured() ? multer.memoryStorage() : multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = file.originalname.toLowerCase().match(/\.[^.]+$/)?.[0] || '';
      cb(null, `${crypto.randomBytes(16).toString('hex')}${ext}`);
    },
  }),
  fileFilter,
  limits: { fileSize: maxMb * 1024 * 1024, files: 6 },
});

export function handleUploadError(err, _req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: `Image too large. Max ${maxMb}MB per file.` });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ message: 'Maximum 6 images allowed.' });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err) {
    return res.status(400).json({ message: err.message || 'Upload failed' });
  }
  next();
}
