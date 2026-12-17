import { Fragment, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Pause,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import type { JargonTerm, ReaderSettings, StudyChunk } from '../types.ts';
import { FONT_SIZE_CLASSES, THEME_TOKENS } from '../utils/themeClasses.ts';

interface ChunkReaderProps {
  title: string;
  source: 'ai' | 'sample' | 'fallback';
  chunks: StudyChunk[];
  settings: ReaderSettings;
  activeIndex: number;
  onSelectChunk: (index: number) => void;
  answeredChecks: Record<string, number>;
  onAnswerCheck: (chunkId: string, optionIndex: number) => void;
  speech: {
    isSupported: boolean;
    isSpeaking: boolean;
    isPaused: boolean;
    activeChunkId: string | null;
    activeCharIndex: number;
    play: (chunkId: string, text: string, rate: number) => void;
    pause: () => void;
    resume: () => void;
    stop: () => void;
  };
}

interface TextSegment {
  text: string;
  start: number;
  end: number;
  jargon?: JargonTerm;
}

function splitBodyWithJargon(body: string, jargonList: JargonTerm[]): TextSegment[] {
  if (!jargonList.length) {
    return [{ text: body, start: 0, end: body.length }];
  }

  const sortedTerms = [...jargonList].sort((a, b) => b.term.length - a.term.length);
  const escaped = sortedTerms.map((j) => j.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const match of body.matchAll(regex)) {
    const matchStart = match.index ?? 0;
    const matchText = match[0];
    if (matchStart > cursor) {
      segments.push({
        text: body.slice(cursor, matchStart),
        start: cursor,
        end: matchStart,
      });
    }
    const matchedJargon = sortedTerms.find(
      (j) => j.term.toLowerCase() === matchText.toLowerCase(),
    );
    segments.push({
      text: matchText,
      start: matchStart,
      end: matchStart + matchText.length,
      jargon: matchedJargon,
    });
    cursor = matchStart + matchText.length;
  }

  if (cursor < body.length) {
    segments.push({
      text: body.slice(cursor),
      start: cursor,
      end: body.length,
    });
  }

  return segments;
}

function renderHighlightedWords(
  segmentText: string,
  segmentStart: number,
  activeCharIndex: number,
  isChunkSpeaking: boolean,
  highlightClass: string,
) {
  if (!isChunkSpeaking || activeCharIndex < 0) {
    return segmentText;
  }

  const tokens = segmentText.split(/(\s+)/);
  let offset = segmentStart;

  return tokens.map((token, idx) => {
    const tokenStart = offset;
    const tokenEnd = offset + token.length;
    offset = tokenEnd;

    if (!token.trim()) {
      return <Fragment key={idx}>{token}</Fragment>;
    }

    const isSpoken = activeCharIndex >= tokenStart && activeCharIndex < tokenEnd;
    return isSpoken ? (
      <mark key={idx} className={highlightClass}>
        {token}
      </mark>
    ) : (
      <Fragment key={idx}>{token}</Fragment>
    );
  });
}

export function ChunkReader({
  title,
  source,
  chunks,
  settings,
  activeIndex,
  onSelectChunk,
  answeredChecks,
  onAnswerCheck,
  speech,
}: ChunkReaderProps) {
  const t = THEME_TOKENS[settings.theme];
  const f = FONT_SIZE_CLASSES[settings.fontSize];

  const [openJargonByChunk, setOpenJargonByChunk] = useState<Record<string, JargonTerm | null>>({});
  const [openQuizByChunk, setOpenQuizByChunk] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  // Scroll focused chunk smoothly into view when navigating via Reading Ruler / keyboard
  useEffect(() => {
    if (settings.readingRuler && cardRefs.current[activeIndex]) {
      cardRefs.current[activeIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeIndex, settings.readingRuler]);

  const toggleJargon = (chunkId: string, term: JargonTerm) => {
    setOpenJargonByChunk((prev) => ({
      ...prev,
      [chunkId]: prev[chunkId]?.term === term.term ? null : term,
    }));
  };

  const toggleQuiz = (chunkId: string) => {
    setOpenQuizByChunk((prev) => ({
      ...prev,
      [chunkId]: !prev[chunkId],
    }));
  };

  return (
    <section id="study-cards" aria-label="Study chunks" className="flex flex-col gap-5">
      {/* Section Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${t.textPrimary}`}>
            {title}
          </h2>
          <p className={`mt-1 text-xs sm:text-sm ${t.textMuted}`}>
            {source === 'ai' && 'Simplified with Gemini AI'}
            {source === 'sample' && 'Curated Sample Lecture'}
            {source === 'fallback' && 'Demo Mode · Offline Structural Chunker'}
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{chunks.length} study cards</span>
            {settings.readingRuler && (
              <>
                <span aria-hidden="true"> · </span>
                <span>Use Up / Down arrows to shift focus</span>
              </>
            )}
          </p>
        </div>

        {settings.readingRuler && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectChunk(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              aria-label="Focus previous chunk"
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${t.surfaceBg} ${t.textPrimary} ${t.ringFocus}`}
            >
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectChunk(Math.min(chunks.length - 1, activeIndex + 1))}
              disabled={activeIndex === chunks.length - 1}
              aria-label="Focus next chunk"
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${t.surfaceBg} ${t.textPrimary} ${t.ringFocus}`}
            >
              <span>Next</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Chunk Cards */}
      <div className="flex flex-col gap-5">
        {chunks.map((chunk, idx) => {
          const isActive = idx === activeIndex;
          const isDimmed = settings.readingRuler && !isActive;
          const isThisChunkSpeaking = speech.isSpeaking && speech.activeChunkId === chunk.id;
          const activeJargon = openJargonByChunk[chunk.id] || null;
          const isQuizOpen = Boolean(openQuizByChunk[chunk.id]) || answeredChecks[chunk.id] !== undefined;
          const selectedAnswer = answeredChecks[chunk.id];
          const segments = splitBodyWithJargon(chunk.body, chunk.jargon);

          return (
            <article
              key={chunk.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onClick={() => onSelectChunk(idx)}
              className={`rounded-2xl border p-6 sm:p-7 transition-all duration-200 ${t.surfaceBg} ${
                isDimmed ? 'opacity-35 hover:opacity-80' : 'opacity-100'
              } ${settings.readingRuler && isActive ? `ring-2 ${t.accentBorder}` : ''}`}
            >
              {/* Card Top Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <span className={`font-mono text-xs font-medium tabular-nums ${t.accentText}`}>
                    {String(chunk.index).padStart(2, '0')} / {String(chunks.length).padStart(2, '0')}
                  </span>
                  <h3 className={`font-display font-semibold tracking-tight ${f.heading} ${t.textPrimary}`}>
                    {chunk.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <span className={`text-xs tabular-nums mr-1 ${t.textMuted}`}>
                    ~{chunk.estimatedSeconds}s
                  </span>

                  {speech.isSupported && (
                    <>
                      {!isThisChunkSpeaking ? (
                        <button
                          type="button"
                          onClick={() =>
                            speech.play(
                              chunk.id,
                              `${chunk.takeaway} ${chunk.body}`,
                              settings.speechRate,
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.surfaceElevated} ${t.textPrimary} hover:opacity-85 ${t.ringFocus}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Listen</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => (speech.isPaused ? speech.resume() : speech.pause())}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${t.accentBg} ${t.accentBgHover} ${t.ringFocus}`}
                          >
                            {speech.isPaused ? (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Resume</span>
                              </>
                            ) : (
                              <>
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Pause</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={speech.stop}
                            aria-label="Stop reading aloud"
                            className={`inline-flex items-center justify-center rounded-lg border p-1.5 ${t.surfaceElevated} ${t.textSecondary} hover:opacity-85 ${t.ringFocus}`}
                          >
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Plain-English Takeaway Callout */}
              <div className={`mt-4 rounded-xl border px-4 py-3 ${t.calloutBg}`}>
                <p className={`text-xs font-semibold mb-1 ${t.accentText}`}>Plain-English Takeaway</p>
                <p
                  className={`${f.takeaway} ${t.textPrimary} ${
                    settings.dyslexiaSpacing ? 'dyslexia-spacing' : ''
                  }`}
                >
                  {chunk.takeaway}
                </p>
              </div>

              {/* Simplified Body with Inline Clickable Jargon + Live Speech Highlighting */}
              <div
                className={`mt-5 max-w-[70ch] ${f.body} ${t.textSecondary} ${
                  settings.dyslexiaSpacing ? 'dyslexia-spacing' : ''
                }`}
              >
                <p>
                  {segments.map((seg, segIdx) => {
                    const spokenContent = renderHighlightedWords(
                      seg.text,
                      seg.start,
                      speech.activeCharIndex - (chunk.takeaway.length + 1),
                      isThisChunkSpeaking,
                      t.wordHighlight,
                    );

                    if (!seg.jargon) {
                      return <Fragment key={segIdx}>{spokenContent}</Fragment>;
                    }

                    const isSelected = activeJargon?.term === seg.jargon.term;
                    return (
                      <button
                        key={segIdx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleJargon(chunk.id, seg.jargon!);
                        }}
                        aria-expanded={isSelected}
                        className={`inline rounded px-1 py-0.5 font-medium transition-colors cursor-pointer ${t.ringFocus} ${
                          isSelected ? t.jargonInlineActive : t.jargonInline
                        }`}
                      >
                        {spokenContent}
                      </button>
                    );
                  })}
                </p>
              </div>

              {/* Jargon Term Quick Bar + Popover Definition */}
              {chunk.jargon.length > 0 && (
                <div className="mt-5" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${t.textMuted}`}>
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Key terms:</span>
                    </span>
                    {chunk.jargon.map((item) => {
                      const open = activeJargon?.term === item.term;
                      return (
                        <button
                          key={item.term}
                          type="button"
                          onClick={() => toggleJargon(chunk.id, item)}
                          aria-expanded={open}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${t.ringFocus} ${
                            open
                              ? `${t.accentSoftBg} ${t.accentBorder}`
                              : `${t.surfaceElevated} ${t.textSecondary} hover:opacity-85`
                          }`}
                        >
                          {item.term}
                        </button>
                      );
                    })}
                  </div>

                  {activeJargon && (
                    <div
                      role="region"
                      aria-label={`Definition for ${activeJargon.term}`}
                      className={`mt-3 rounded-xl border p-4 ${t.surfaceElevated}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className={`text-sm font-semibold ${t.textPrimary}`}>{activeJargon.term}</p>
                          <p className={`mt-1 text-sm leading-relaxed ${t.textSecondary}`}>
                            {activeJargon.definition}
                          </p>
                          {activeJargon.analogy && (
                            <p className={`mt-1.5 text-xs leading-relaxed ${t.textMuted}`}>
                              Everyday picture: {activeJargon.analogy}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenJargonByChunk((prev) => ({ ...prev, [chunk.id]: null }))
                          }
                          aria-label="Close definition"
                          className={`rounded-md p-1 ${t.textMuted} hover:opacity-80 ${t.ringFocus}`}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 1-Click Check My Understanding Mini-Quiz */}
              <div className={`mt-5 pt-4 border-t ${t.border}`} onClick={(e) => e.stopPropagation()}>
                {!isQuizOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleQuiz(chunk.id)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${t.surfaceElevated} ${t.textPrimary} hover:opacity-85 ${t.ringFocus}`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Check My Understanding</span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${t.textPrimary}`}>
                        {chunk.check.question}
                      </p>
                      {selectedAnswer === undefined && (
                        <button
                          type="button"
                          onClick={() => toggleQuiz(chunk.id)}
                          className={`text-xs underline underline-offset-4 ${t.textMuted} ${t.ringFocus}`}
                        >
                          Hide
                        </button>
                      )}
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {chunk.check.options.map((option, optIdx) => {
                        const isPicked = selectedAnswer === optIdx;
                        const isCorrect = optIdx === chunk.check.correctIndex;
                        const hasAnswered = selectedAnswer !== undefined;

                        let optionClasses = `${t.surfaceElevated} ${t.textSecondary} hover:opacity-90`;
                        if (hasAnswered && isCorrect) {
                          optionClasses =
                            settings.theme === 'dark'
                              ? 'bg-emerald-950/70 border-emerald-500/70 text-emerald-100'
                              : 'bg-emerald-50 border-emerald-400 text-emerald-950';
                        } else if (hasAnswered && isPicked && !isCorrect) {
                          optionClasses =
                            settings.theme === 'dark'
                              ? 'bg-amber-950/70 border-amber-500/70 text-amber-100'
                              : 'bg-amber-50 border-amber-400 text-amber-950';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => onAnswerCheck(chunk.id, optIdx)}
                            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm leading-snug transition-colors ${optionClasses} ${t.ringFocus}`}
                          >
                            <span className="font-mono text-xs font-semibold shrink-0 mt-0.5">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedAnswer !== undefined && (
                      <div
                        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                          selectedAnswer === chunk.check.correctIndex
                            ? settings.theme === 'dark'
                              ? 'bg-emerald-950/50 border-emerald-700 text-emerald-100'
                              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : settings.theme === 'dark'
                              ? 'bg-amber-950/50 border-amber-700 text-amber-100'
                              : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <span className="font-semibold">
                            {selectedAnswer === chunk.check.correctIndex
                              ? 'Got it: '
                              : 'Good try — '}
                          </span>
                          <span>{chunk.check.explanation}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
