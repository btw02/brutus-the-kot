/**
 * Dev server for Brutus the Kot.
 *
 * Serves the static app and proxies /api/ollama/* → localhost:11434
 * so the browser avoids CORS issues with Ollama.
 */

import express from 'express';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ?? 3747;
const OLLAMA_BASE = process.env.OLLAMA_HOST ?? 'http://localhost:11434';

const app = express();

// Proxy /api/ollama/* → Ollama
app.use('/api/ollama', async (req, res) => {
  const target = `${OLLAMA_BASE}${req.url}`;
  try {
    const body = req.method !== 'GET' && req.method !== 'HEAD'
      ? await readBody(req)
      : undefined;

    const upstream = await fetch(target, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body,
      signal: AbortSignal.timeout(15_000),
    });

    res.status(upstream.status);
    upstream.headers.forEach((v, k) => {
      if (!['transfer-encoding', 'connection'].includes(k)) res.setHeader(k, v);
    });
    const buf = await upstream.arrayBuffer();
    res.end(Buffer.from(buf));
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// Static files
app.use(express.static(__dir, {
  index: 'index.html',
  setHeaders(res, path) {
    if (path.endsWith('.js')) res.setHeader('Content-Type', 'application/javascript');
  },
}));

/** Read a request body as a UTF-8 string. */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

createServer(app).listen(PORT, () => {
  console.log(`Brutus is live → http://localhost:${PORT}`);
  console.log(`Ollama proxy → ${OLLAMA_BASE}  (set OLLAMA_HOST to override)`);
});
