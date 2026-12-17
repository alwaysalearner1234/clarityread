import { GoogleGenAI } from '@google/genai';
import type { ClarityResponse, StudyChunk } from '../src/types.ts';

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'A clear, concise 3 to 7 word topic title for the passage.',
    },
    chunks: {
      type: 'array',
      description: 'Between 3 and 6 digestible learning chunks covering the entire passage.',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Short 3 to 6 word heading for this chunk.',
          },
          takeaway: {
            type: 'string',
            description: 'One calm, plain-English sentence summarizing the core idea.',
          },
          body: {
            type: 'string',
            description:
              'Simplified 2 to 4 sentences explaining this section clearly with low working-memory load. Preserve key terminology naturally so jargon definitions match exact words in the body.',
          },
          jargon: {
            type: 'array',
            description: '2 to 4 technical or dense terms used in the body.',
            items: {
              type: 'object',
              properties: {
                term: {
                  type: 'string',
                  description: 'Exact word or short phrase appearing in the chunk body.',
                },
                definition: {
                  type: 'string',
                  description: 'Plain-English definition in 1 short sentence.',
                },
                analogy: {
                  type: 'string',
                  description: 'Optional brief everyday analogy.',
                },
              },
              required: ['term', 'definition'],
            },
          },
          check: {
            type: 'object',
            properties: {
              question: {
                type: 'string',
                description: 'One active-recall multiple-choice question testing comprehension of this chunk.',
              },
              options: {
                type: 'array',
                items: { type: 'string' },
                description: 'Exactly 4 concise answer choices.',
              },
              correctIndex: {
                type: 'integer',
                description: 'Zero-based index (0 to 3) of the right option.',
              },
              explanation: {
                type: 'string',
                description: 'Encouraging 1-sentence explanation of why that answer is right.',
              },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
        required: ['title', 'takeaway', 'body', 'jargon', 'check'],
      },
    },
  },
  required: ['title', 'chunks'],
};

const SYSTEM_INSTRUCTION = `You are an accessible education specialist grounded in Cognitive Load Theory.
Your job is to transform dense academic prose into calm, dyslexia- and ADHD-friendly learning chunks.
Rules:
1. Split the passage into 3 to 6 logical chunks (never omit important concepts).
2. Each chunk body must be 2 to 4 clear, direct sentences (under 75 words per chunk) in active voice.
3. Each chunk needs a 1-sentence plain-English takeaway.
4. Include 2 to 4 jargon definitions per chunk. Each "term" MUST appear verbatim in that chunk's "body" text so the UI can highlight it inline.
5. Include 1 thoughtful multiple-choice check per chunk with 4 plausible options and a warm, encouraging explanation.`;

interface RawChunk {
  title?: string;
  takeaway?: string;
  body?: string;
  jargon?: Array<{ term?: string; definition?: string; analogy?: string }>;
  check?: {
    question?: string;
    options?: string[];
    correctIndex?: number;
    explanation?: string;
  };
}

export async function analyzeTextWithGemini(text: string): Promise<ClarityResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
  if (!apiKey) {
    const err = new Error('Gemini API key is not configured on the server.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 503;
    (err as Error & { statusCode?: number; code?: string }).code = 'MISSING_API_KEY';
    throw err;
  }

  const trimmed = text.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    system_instruction: SYSTEM_INSTRUCTION,
    input: `Transform the following academic text into calm study chunks:\n\n${trimmed}`,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: RESPONSE_SCHEMA,
    },
  });

  const rawJson = interaction.output_text?.trim();
  if (!rawJson) {
    throw new Error('Model returned an empty response.');
  }

  const parsed = JSON.parse(rawJson) as { title?: string; chunks?: RawChunk[] };
  if (!Array.isArray(parsed.chunks) || parsed.chunks.length === 0) {
    throw new Error('Model response did not include valid study chunks.');
  }

  const normalizedChunks: StudyChunk[] = parsed.chunks.slice(0, 6).map((chunk, idx) => {
    const body = (chunk.body || '').trim();
    const words = body.split(/\s+/).filter(Boolean).length;
    const options = Array.isArray(chunk.check?.options) && chunk.check.options.length >= 2
      ? chunk.check.options.slice(0, 4)
      : ['Core mechanism described above', 'Unrelated external factor', 'Opposite effect', 'None of the above'];

    const rawIndex = typeof chunk.check?.correctIndex === 'number' ? chunk.check.correctIndex : 0;
    const safeIndex = Math.max(0, Math.min(options.length - 1, rawIndex));

    return {
      id: `chunk-${idx + 1}`,
      index: idx + 1,
      title: (chunk.title || `Section ${idx + 1}`).trim(),
      takeaway: (chunk.takeaway || body.split('.')[0] || '').trim(),
      body,
      estimatedSeconds: Math.max(25, Math.round((words / 140) * 60)),
      jargon: Array.isArray(chunk.jargon)
        ? chunk.jargon
            .filter((j) => j.term && j.definition)
            .slice(0, 4)
            .map((j) => ({
              term: String(j.term).trim(),
              definition: String(j.definition).trim(),
              analogy: j.analogy ? String(j.analogy).trim() : undefined,
            }))
        : [],
      check: {
        question: (chunk.check?.question || 'What is the main point of this section?').trim(),
        options,
        correctIndex: safeIndex,
        explanation: (chunk.check?.explanation || 'Review the takeaway above to reinforce this concept.').trim(),
      },
    };
  });

  return {
    title: (parsed.title || 'Study Breakdown').trim(),
    source: 'ai',
    originalWordCount: wordCount,
    chunks: normalizedChunks,
  };
}
