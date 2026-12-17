import { useEffect, useState } from 'react';
import { Check, Copy, Wind, X } from 'lucide-react';
import type { ClarityResponse, ReaderTheme } from '../types.ts';
import { THEME_TOKENS } from '../utils/themeClasses.ts';

interface FocusFooterProps {
  result: ClarityResponse;
  activeIndex: number;
  answeredChecks: Record<string, number>;
  theme: ReaderTheme;
  onOpenBreathe: () => void;
}

function formatMarkdownExport(result: ClarityResponse): string {
  const lines: string[] = [`# ${result.title}`, ''];
  for (const chunk of result.chunks) {
    lines.push(`## ${chunk.index}. ${chunk.title}`);
    lines.push(`> **Takeaway:** ${chunk.takeaway}`);
    lines.push('');
    lines.push(chunk.body);
    lines.push('');
    if (chunk.jargon.length > 0) {
      lines.push('**Key Terms:**');
      for (const term of chunk.jargon) {
        lines.push(
          `- **${term.term}**: ${term.definition}${term.analogy ? ` (${term.analogy})` : ''}`,
        );
      }
      lines.push('');
    }
    lines.push(`**Self-Check:** ${chunk.check.question}`);
    lines.push(`- Answer: ${chunk.check.options[chunk.check.correctIndex]}`);
    lines.push('');
  }
  return lines.join('\n');
}

export function FocusFooter({
  result,
  activeIndex,
  answeredChecks,
  theme,
  onOpenBreathe,
}: FocusFooterProps) {
  const t = THEME_TOKENS[theme];
  const [copied, setCopied] = useState(false);

  const totalChunks = result.chunks.length;
  const remainingSeconds = result.chunks
    .slice(activeIndex)
    .reduce((sum, c) => sum + c.estimatedSeconds, 0);
  const minutesLeft = Math.max(1, Math.ceil(remainingSeconds / 60));
  const completedChecks = Object.keys(answeredChecks).length;
  const progressPercent = totalChunks > 0 ? Math.round(((activeIndex + 1) / totalChunks) * 100) : 0;

  const handleCopyMarkdown = async () => {
    const md = formatMarkdownExport(result);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy via temporary textarea if clipboard permission is restricted
      const area = document.createElement('textarea');
      area.value = md;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section
        aria-label="Study progress and focus actions"
        className={`rounded-2xl border p-5 sm:p-6 ${t.surfaceBg} transition-colors`}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm tabular-nums">
              <span className={`font-semibold ${t.textPrimary}`}>
                Chunk {activeIndex + 1} of {totalChunks}
              </span>
              <span aria-hidden="true" className={t.textMuted}>·</span>
              <span className={t.textSecondary}>~{minutesLeft} min left</span>
              <span aria-hidden="true" className={t.textMuted}>·</span>
              <span className={t.textSecondary}>
                {completedChecks} of {totalChunks} checks completed
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Reading progress"
              className={`mt-2.5 h-2 w-full max-w-md overflow-hidden rounded-full ${t.segmentedBg}`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  theme === 'dark' ? 'bg-sky-400' : theme === 'paper' ? 'bg-[#1D5B79]' : 'bg-sky-700'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBreathe}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.surfaceElevated} ${t.textPrimary} hover:opacity-85 ${t.ringFocus}`}
            >
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              <span>30s Breathe Reset</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${t.accentBg} ${t.accentBgHover} ${t.ringFocus}`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied Markdown</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy as Markdown</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
  );
}

export function BreatheModal({ theme, onClose }: { theme: ReaderTheme; onClose: () => void }) {
  const t = THEME_TOKENS[theme];
  const [secondsLeft, setSecondsLeft] = useState(30);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const elapsed = 30 - secondsLeft;
  const cyclePos = elapsed % 12; // 4s inhale, 4s hold, 4s exhale
  let phaseLabel = 'Inhale slowly';
  let phaseSeconds = 4 - cyclePos;
  let circleScale = 1.0 + (cyclePos / 4) * 0.25;

  if (cyclePos >= 4 && cyclePos < 8) {
    phaseLabel = 'Hold gently';
    phaseSeconds = 8 - cyclePos;
    circleScale = 1.25;
  } else if (cyclePos >= 8) {
    phaseLabel = 'Exhale calmly';
    phaseSeconds = 12 - cyclePos;
    circleScale = 1.25 - ((cyclePos - 8) / 4) * 0.25;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathe-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-xl ${t.surfaceBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="breathe-modal-title" className={`font-display text-xl font-bold ${t.textPrimary}`}>
              30-Second Breathe Reset
            </h2>
            <p className={`mt-1 text-xs ${t.textMuted}`}>
              Inhale 4s · Hold 4s · Exhale 4s
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close breathing exercise"
            className={`rounded-lg p-1.5 ${t.textMuted} hover:opacity-80 ${t.ringFocus}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="my-8 flex flex-col items-center justify-center">
          <div
            className={`flex h-40 w-40 items-center justify-center rounded-full border-2 transition-transform duration-1000 ease-in-out ${t.calloutBg} ${t.accentBorder}`}
            style={{ transform: `scale(${secondsLeft === 0 ? 1 : circleScale})` }}
          >
            <div className="text-center">
              <p className={`text-sm font-semibold ${t.textPrimary}`}>
                {secondsLeft === 0 ? 'Reset Complete' : phaseLabel}
              </p>
              <p className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${t.accentText}`}>
                {secondsLeft === 0 ? '00s' : `${phaseSeconds}s`}
              </p>
            </div>
          </div>

          <p className={`mt-6 font-mono text-xs tabular-nums ${t.textMuted}`}>
            {secondsLeft > 0 ? `${secondsLeft} seconds remaining` : 'Ready to return to your study cards'}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3">
          {secondsLeft === 0 && (
            <button
              type="button"
              onClick={() => setSecondsLeft(30)}
              className={`rounded-lg border px-4 py-2 text-xs font-medium ${t.surfaceElevated} ${t.textPrimary} ${t.ringFocus}`}
            >
              Restart 30s
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${t.accentBg} ${t.accentBgHover} ${t.ringFocus}`}
          >
            Return to Reading
          </button>
        </div>
      </div>
    </div>
  );
}
