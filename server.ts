import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { analyzeTextWithGemini } from './server/analyzeWithGemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!text || text.length < 20) {
        res.status(400).json({
          error: 'Please paste at least 20 characters of text to simplify.',
          code: 'INVALID_INPUT',
        });
        return;
      }

      if (text.length > 16000) {
        res.status(400).json({
          error: 'Passage is too long. Please keep input under 16,000 characters.',
          code: 'INPUT_TOO_LONG',
        });
        return;
      }

      const result = await analyzeTextWithGemini(text);
      res.json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number; code?: string };
      const status = err.statusCode || err.status || 500;
      console.error('[/api/analyze] Error:', err.message);
      res.status(status).json({
        error: err.message || 'Unable to simplify text with AI right now.',
        code: err.code || 'ANALYSIS_FAILED',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ClarityRead server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
