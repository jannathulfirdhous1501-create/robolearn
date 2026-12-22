import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { env, uploadRoot } from '../config/env.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

const IMAGE_TYPES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/svg+xml': '.svg',
};
const REFERENCE_TYPES: Record<string, string> = { ...IMAGE_TYPES, 'application/pdf': '.pdf' };

function sniffMatches(mime: string, buf: Buffer): boolean {
  switch (mime) {
    case 'image/png':
      return buf
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'image/jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case 'application/pdf':
      return buf.subarray(0, 5).toString('latin1') === '%PDF-';
    case 'image/svg+xml':
      return /<svg[\s>]/i.test(buf.toString('utf8'));
    default:
      return false;
  }
}

/** SVG can carry scripts. Reject anything that could execute or load external content. */
function svgIsSafe(text: string): boolean {
  const t = text.toLowerCase();
  return !(
    t.includes('<script') ||
    t.includes('javascript:') ||
    t.includes('<foreignobject') ||
    t.includes('<iframe') ||
    t.includes('<!entity') ||
    /\son[a-z]+\s*=/.test(t) ||
    /(href|src)\s*=\s*["']\s*(https?:)?\/\//.test(t)
  );
}

function makeUploader(sub: 'reference' | 'components', types: Record<string, string>) {
  const dir = path.join(uploadRoot, sub);
  fs.mkdirSync(dir, { recursive: true });
  const upload = multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (_req, file, cb) => cb(null, `${randomUUID()}${types[file.mimetype]}`),
    }),
    limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!types[file.mimetype])
        return cb(new ApiError(400, `Unsupported file type: ${file.mimetype}`));
      cb(null, true);
    },
  });
  return router.post(
    `/${sub === 'reference' ? 'reference-image' : 'component-image'}`,
    upload.single('file'),
    (req, res) => {
      const file = req.file;
      if (!file) throw new ApiError(400, 'No file uploaded (use form field "file")');
      const buf = fs.readFileSync(file.path);
      let ok = sniffMatches(file.mimetype, buf);
      if (ok && file.mimetype === 'image/svg+xml') ok = svgIsSafe(buf.toString('utf8'));
      if (!ok) {
        fs.unlinkSync(file.path);
        throw new ApiError(
          400,
          'The file content does not match its type, or contains unsafe content',
        );
      }
      res.status(201).json({
        url: `/uploads/${sub}/${file.filename}`,
        mimeType: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      });
    },
  );
}

makeUploader('reference', REFERENCE_TYPES);
makeUploader('components', IMAGE_TYPES);

export default router;
