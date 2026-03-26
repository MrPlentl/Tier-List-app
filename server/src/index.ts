import express, { Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif']);

let currentDirectory: string = process.env.IMAGES_DIR || '';

// ── Status ──────────────────────────────────────────────────────────────────
app.get('/api/status', (_req: Request, res: Response) => {
  res.json({ directory: currentDirectory, ok: true });
});

// ── Set directory ────────────────────────────────────────────────────────────
app.post('/api/directory', (req: Request, res: Response) => {
  const { directory } = req.body as { directory: string };

  if (!directory || typeof directory !== 'string') {
    return res.status(400).json({ error: 'Missing directory path' });
  }

  const resolved = path.resolve(directory);

  if (!fs.existsSync(resolved)) {
    return res.status(400).json({ error: `Directory not found: ${resolved}` });
  }

  const stat = fs.statSync(resolved);
  if (!stat.isDirectory()) {
    return res.status(400).json({ error: 'Path is not a directory' });
  }

  currentDirectory = resolved;
  console.log(`[scan] Directory set to: ${resolved}`);
  res.json({ success: true, directory: resolved });
});

// ── List images ──────────────────────────────────────────────────────────────
app.get('/api/images', (_req: Request, res: Response) => {
  if (!currentDirectory) {
    return res.status(400).json({ error: 'No directory configured. POST /api/directory first.' });
  }

  try {
    const files = fs.readdirSync(currentDirectory);
    const images = files
      .filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()))
      .sort((a, b) => a.localeCompare(b));

    console.log(`[scan] Found ${images.length} images in ${currentDirectory}`);
    res.json({ images, directory: currentDirectory, total: images.length });
  } catch (err) {
    console.error('[scan] Error reading directory:', err);
    res.status(500).json({ error: 'Failed to read directory' });
  }
});

// ── Serve individual image ───────────────────────────────────────────────────
app.get('/api/image/:filename', (req: Request, res: Response) => {
  if (!currentDirectory) {
    return res.status(400).json({ error: 'No directory configured' });
  }

  const filename = path.basename(req.params.filename); // sanitize — no traversal
  const filepath = path.join(currentDirectory, filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: `File not found: ${filename}` });
  }

  // Determine content-type from extension
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.bmp': 'image/bmp',
    '.avif': 'image/avif',
  };
  const contentType = mimeMap[ext] ?? 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(filepath);
});

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n┌─────────────────────────────────────────┐`);
  console.log(`│   THE ELITE STANDARD — Image Server     │`);
  console.log(`│   http://localhost:${PORT}                  │`);
  if (currentDirectory) {
    console.log(`│   IMAGES_DIR: ${currentDirectory.slice(0, 25)}...`);
  } else {
    console.log(`│   Waiting for directory via POST /api/directory`);
  }
  console.log(`└─────────────────────────────────────────┘\n`);
});
