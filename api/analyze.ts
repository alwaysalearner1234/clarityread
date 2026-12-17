import { analyzeTextWithGemini } from '../server/analyzeWithGemini.ts';

interface VercelReq {
  method?: string;
  body?: { text?: unknown };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' });
    return;
  }

  try {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length < 20) {
      res.status(400).json({
        error: 'Please paste at least 20 characters of text to simplify.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const result = await analyzeTextWithGemini(text);
    res.status(200).json(result);
  } catch (error) {
    const err = error as Error & { statusCode?: number; status?: number; code?: string };
    const status = err.statusCode || err.status || 500;
    res.status(status).json({
      error: err.message || 'Unable to simplify text right now.',
      code: err.code || 'ANALYSIS_FAILED',
    });
  }
}
