import { ArrowRight, BookOpenText, Loader2, RotateCcw } from 'lucide-react';
import { SAMPLE_LECTURES } from '../data/sampleText.ts';
import type { ClarityResponse, ReaderTheme } from '../types.ts';
import { THEME_TOKENS } from '../utils/themeClasses.ts';

interface InputPanelProps {
  text: string;
  onTextChange: (value: string) => void;
  onSimplify: () => void;
  onLoadSample: (sampleId: string) => void;
  onUseFallback: () => void;
  onReset: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  result: ClarityResponse | null;
  theme: ReaderTheme;
}

export function InputPanel({
  text,
  onTextChange,
  onSimplify,
  onLoadSample,
  onUseFallback,
  onReset,
  isLoading,
  errorMessage,
  result,
  theme,
}: InputPanelProps) {
  const t = THEME_TOKENS[theme];
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  const estimatedRawMinutes = Math.max(1, Math.round(wordCount / 175));

  const totalJargon = result
    ? result.chunks.reduce((acc, chunk) => acc + chunk.jargon.length, 0)
    : 0;
  const totalSeconds = result
    ? result.chunks.reduce((acc, chunk) => acc + chunk.estimatedSeconds, 0)
    : 0;
  const avgChunkMinutes = result && result.chunks.length > 0
    ? Math.max(1, Math.round(totalSeconds / result.chunks.length / 60))
    : 1;

  return (
    <section id="workspace" className={`rounded-2xl border p-6 sm:p-8 ${t.surfaceBg} transition-colors`}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              className={`font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance ${t.textPrimary}`}
            >
              Turn dense academic prose into calm, manageable chunks
            </h1>
            <p className={`mt-2 max-w-2xl text-sm sm:text-base ${t.textSecondary}`}>
              Paste a textbook excerpt, syllabus, or lecture transcript. Read with synchronized audio,
              clickable plain-English definitions, and quick comprehension checks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onLoadSample(SAMPLE_LECTURES[0].id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.surfaceElevated} ${t.textPrimary} hover:opacity-85 ${t.ringFocus}`}
            >
              <BookOpenText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try Sample Lecture</span>
            </button>
            <button
              type="button"
              onClick={() => onLoadSample(SAMPLE_LECTURES[1].id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.surfaceElevated} ${t.textSecondary} hover:opacity-85 ${t.ringFocus}`}
            >
              <span>Biology Sample</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="academic-text-input" className="sr-only">
            Paste dense academic text
          </label>
          <textarea
            id="academic-text-input"
            rows={5}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste a dense paragraph from a textbook, research paper, or lecture notes — or click Try Sample Lecture above..."
            className={`w-full rounded-xl border p-4 text-sm sm:text-[15px] leading-relaxed transition-colors resize-y ${t.surfaceElevated} ${t.textPrimary} placeholder:opacity-60 ${t.ringFocus}`}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className={`flex flex-wrap items-center gap-2 text-xs tabular-nums ${t.textMuted}`}>
              <span>{wordCount} words</span>
              <span aria-hidden="true">·</span>
              <span>
                {wordCount > 0 ? `~${estimatedRawMinutes} min dense read` : 'Ready for input'}
              </span>
              {text.trim().length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onReset}
                    className={`inline-flex items-center gap-1 underline underline-offset-4 hover:opacity-80 ${t.textSecondary} ${t.ringFocus}`}
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onSimplify}
              disabled={isLoading || text.trim().length < 20}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${t.accentBg} ${t.accentBgHover} ${t.ringFocus}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Breaking down passage...</span>
                </>
              ) : (
                <>
                  <span>Simplify &amp; Chunk</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Honest Error Banner with Explicit Local Fallback Option */}
        {errorMessage && (
          <div
            role="alert"
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${t.surfaceElevated}`}
          >
            <div className="text-sm">
              <p className={`font-semibold ${t.textPrimary}`}>AI simplification unavailable</p>
              <p className={`mt-0.5 text-xs ${t.textSecondary}`}>{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={onUseFallback}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 ${t.surfaceBg} ${t.textPrimary} hover:opacity-85 ${t.ringFocus}`}
            >
              <span>Use Offline Chunker (Demo Mode)</span>
            </button>
          </div>
        )}

        {/* Before / After Cognitive Load Meter */}
        {result && result.chunks.length > 0 && (
          <div
            className={`rounded-xl border px-4 py-3.5 ${t.calloutBg} transition-colors`}
            aria-label="Cognitive load comparison"
          >
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums">
                <span className={`font-semibold ${t.textPrimary}`}>Before:</span>
                <span className={t.textSecondary}>1 dense wall of prose</span>
                <span aria-hidden="true" className={t.textMuted}>·</span>
                <span className={t.textSecondary}>{result.originalWordCount} words</span>
                <span aria-hidden="true" className={t.textMuted}>·</span>
                <span className={t.textSecondary}>{totalJargon} technical terms</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums">
                <span className={`font-semibold ${t.accentText}`}>After ClarityRead:</span>
                <span className={t.textPrimary}>{result.chunks.length} calm chunks</span>
                <span aria-hidden="true" className={t.textMuted}>·</span>
                <span className={t.textPrimary}>~{avgChunkMinutes} min each</span>
                <span aria-hidden="true" className={t.textMuted}>·</span>
                <span className={t.textPrimary}>{totalJargon} plain definitions</span>
                {result.source === 'fallback' && (
                  <>
                    <span aria-hidden="true" className={t.textMuted}>·</span>
                    <span className={`font-mono text-xs ${t.textMuted}`}>Demo Mode</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
