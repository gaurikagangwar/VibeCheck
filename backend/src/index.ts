import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPool } from './db/pool.js';
import { ensureSchemaAndSeed } from './db/init.js';
import { apiRouter } from './routes/api.js';

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiRouter);

// Serve built frontend bundle in production (e.g., unified Render Web Service)
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(currentDir, '../../dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[VibeCheck API Error]:', err.message);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

async function start() {
  const pool = getPool();
  if (pool) {
    try {
      await ensureSchemaAndSeed(pool);
      console.log('[VibeCheck] Connected to PostgreSQL and verified schema + 152 synthetic creators.');
    } catch (err) {
      console.error('[VibeCheck] PostgreSQL connection warning:', (err as Error).message);
    }
  } else {
    console.warn('[VibeCheck] DATABASE_URL not set yet. Server started, awaiting PostgreSQL URL.');
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[VibeCheck] Backend API listening on http://127.0.0.1:${port}`);
  });
}

start();
