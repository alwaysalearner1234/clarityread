import type { ClarityResponse, JargonTerm, StudyChunk } from '../types.ts';

const KNOWN_ACADEMIC_GLOSSARY: Record<string, { definition: string; analogy?: string }> = {
  deadlock: {
    definition: 'A permanent stall where two or more tasks wait for each other in a loop.',
    analogy: 'Two drivers blocking a narrow bridge, each waiting for the other to back up.',
  },
  cognitive: {
    definition: 'Relating to mental processes like attention, reading comprehension, and working memory.',
  },
  homeostasis: {
    definition: 'The steady internal balance a living system maintains despite outside changes.',
    analogy: 'Like a home thermostat keeping room temperature steady.',
  },
  neuroplasticity: {
    definition: 'The brain’s ability to reorganize and form new neural pathways through practice.',
  },
  algorithm: {
    definition: 'A clear, step-by-step procedure for solving a problem or finishing a task.',
  },
  mitochondria: {
    definition: 'Cell structures that convert fuel from food into usable chemical energy (ATP).',
  },
  photosynthesis: {
    definition: 'How plants convert sunlight, water, and carbon dioxide into sugar and oxygen.',
  },
  entropy: {
    definition: 'A measure of how spread out energy or disorder is inside a system.',
  },
  equilibrium: {
    definition: 'A balanced state where opposing forces or rates cancel each other out.',
  },
  paradigm: {
    definition: 'A standard framework or way of thinking about how a field works.',
  },
  amortized: {
    definition: 'Spread out or averaged over many operations rather than counted all at once.',
  },
  stochastic: {
    definition: 'Involving randomness or probability rather than fixed predictable steps.',
  },
  heuristic: {
    definition: 'A practical rule of thumb that finds a good answer quickly without checking every option.',
  },
  synthesis: {
    definition: 'Combining separate parts or ideas into a unified whole.',
  },
  metabolism: {
    definition: 'All chemical reactions in an organism that turn fuel into energy and building blocks.',
  },
  taxonomy: {
    definition: 'An organized system for grouping and naming related concepts or organisms.',
  },
  empirical: {
    definition: 'Based on direct observation and measurable experiments rather than pure theory.',
  },
  latency: {
    definition: 'The delay between starting an action and seeing its result.',
  },
  concurrency: {
    definition: 'Managing multiple overlapping tasks so they make progress without corrupting shared data.',
  },
  abstraction: {
    definition: 'Hiding complex inner details behind a simpler interface you can use directly.',
  },
};

const STOP_WORDS = new Set([
  'according', 'although', 'another', 'because', 'between', 'consequently',
  'different', 'following', 'furthermore', 'however', 'including', 'instead',
  'meanwhile', 'moreover', 'nevertheless', 'otherwise', 'several', 'similarly',
  'therefore', 'throughout', 'together', 'typically', 'whereas', 'whether',
  'within', 'without', 'through', 'against', 'already', 'before', 'during',
]);

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [cleaned];
  return parts.map((s) => s.trim()).filter((s) => s.length > 0);
}

function extractJargonForChunk(body: string): JargonTerm[] {
  const found: JargonTerm[] = [];
  const seen = new Set<string>();
  const words = body.match(/[A-Za-z][A-Za-z-]{6,}/g) || [];

  for (const rawWord of words) {
    const lower = rawWord.toLowerCase();
    if (seen.has(lower) || STOP_WORDS.has(lower)) continue;

    if (KNOWN_ACADEMIC_GLOSSARY[lower]) {
      seen.add(lower);
      found.push({
        term: rawWord,
        definition: KNOWN_ACADEMIC_GLOSSARY[lower].definition,
        analogy: KNOWN_ACADEMIC_GLOSSARY[lower].analogy,
      });
    }
    if (found.length >= 3) break;
  }

  if (found.length < 2) {
    const candidates = [...new Set(words)]
      .filter((w) => !seen.has(w.toLowerCase()) && !STOP_WORDS.has(w.toLowerCase()) && w.length >= 9)
      .slice(0, 3 - found.length);

    for (const term of candidates) {
      seen.add(term.toLowerCase());
      found.push({
        term,
        definition: `Key domain concept in this passage referring to "${term.toLowerCase()}" within the sentence context.`,
      });
    }
  }

  return found;
}

function simplifySentence(sentence: string): string {
  return sentence
    .replace(/\bwherein\b/gi, 'where')
    .replace(/\bwhereby\b/gi, 'by which')
    .replace(/\bconsequently\b/gi, 'as a result')
    .replace(/\bfurthermore\b/gi, 'in addition')
    .replace(/\bnevertheless\b/gi, 'even so')
    .replace(/\butilizing\b/gi, 'using')
    .replace(/\bconstitutes\b/gi, 'is')
    .trim();
}

export function buildFallbackChunks(rawText: string): ClarityResponse {
  const trimmed = rawText.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const sentences = splitSentences(trimmed).map(simplifySentence);

  if (sentences.length === 0) {
    return {
      title: 'Reading Breakdown',
      source: 'fallback',
      originalWordCount: 0,
      chunks: [],
    };
  }

  const targetChunkCount = Math.min(6, Math.max(3, Math.ceil(sentences.length / 2.5)));
  const groupSize = Math.max(1, Math.ceil(sentences.length / targetChunkCount));

  const chunks: StudyChunk[] = [];
  for (let i = 0; i < sentences.length; i += groupSize) {
    const group = sentences.slice(i, i + groupSize);
    const body = group.join(' ');
    const idx = chunks.length + 1;
    const words = body.split(/\s+/).filter(Boolean).length;
    const firstClause = group[0].replace(/[.!?]+$/, '');
    const takeaway =
      firstClause.length > 125 ? `${firstClause.slice(0, 122).trim()}...` : `${firstClause}.`;

    const jargon = extractJargonForChunk(body);
    const anchorTerm = jargon[0]?.term || 'core idea';

    const titleWords = group[0]
      .replace(/[^A-Za-z0-9\s-]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 5)
      .join(' ');

    chunks.push({
      id: `chunk-${idx}`,
      index: idx,
      title: titleWords ? `${titleWords}` : `Concept ${idx}`,
      takeaway,
      body,
      estimatedSeconds: Math.max(20, Math.round((words / 140) * 60)),
      jargon,
      check: {
        question: `Which statement best matches the role of "${anchorTerm}" in this section?`,
        options: [
          takeaway,
          'It is mentioned only as an unrelated historical footnote.',
          'It prevents any process in the passage from functioning.',
          'It replaces all earlier steps with random guesswork.',
        ],
        correctIndex: 0,
        explanation:
          'Active recall tip: summarize this chunk in your own words before moving to the next card.',
      },
    });
  }

  const titleSeed = sentences[0]
    .replace(/[^A-Za-z0-9\s-]/g, '')
    .split(/\s+/)
    .slice(0, 6)
    .join(' ');

  return {
    title: titleSeed || 'Calm Reading Breakdown',
    source: 'fallback',
    originalWordCount: wordCount,
    chunks: chunks.slice(0, 6),
  };
}
