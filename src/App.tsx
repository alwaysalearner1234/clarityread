import { useCallback, useEffect, useState } from 'react';
import { AccessibilityBar } from './components/AccessibilityBar.tsx';
import { ChunkReader } from './components/ChunkReader.tsx';
import { BreatheModal, FocusFooter } from './components/FocusFooter.tsx';
import { InputPanel } from './components/InputPanel.tsx';
import { SAMPLE_LECTURES } from './data/sampleText.ts';
import { useSpeechReader } from './hooks/useSpeechReader.ts';
import type { ClarityResponse, ReaderSettings } from './types.ts';
import { buildFallbackChunks } from './utils/fallbackChunker.ts';
import { THEME_TOKENS } from './utils/themeClasses.ts';

const SETTINGS_STORAGE_KEY = 'clarityread_settings_v1';

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'paper',
  dyslexiaSpacing: false,
  fontSize: 'md',
  readingRuler: false,
  speechRate: 1.0,
};

function loadInitialSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ReaderSettings>;
    return {
      theme: parsed.theme === 'light' || parsed.theme === 'paper' || parsed.theme === 'dark' ? parsed.theme : DEFAULT_SETTINGS.theme,
      dyslexiaSpacing: Boolean(parsed.dyslexiaSpacing),
      fontSize: parsed.fontSize === 'sm' || parsed.fontSize === 'md' || parsed.fontSize === 'lg' || parsed.fontSize === 'xl' ? parsed.fontSize : DEFAULT_SETTINGS.fontSize,
      readingRuler: Boolean(parsed.readingRuler),
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : DEFAULT_SETTINGS.speechRate,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<ReaderSettings>(loadInitialSettings);
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<ClarityResponse | null>(null);
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);
  const [answeredChecks, setAnsweredChecks] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [breatheOpen, setBreatheOpen] = useState(false);

  const speech = useSpeechReader();
  const t = THEME_TOKENS[settings.theme];

  // Sync Tailwind dark class and persist UI preferences
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Keyboard navigation (ArrowUp / ArrowDown) for Reading Ruler & chunk focus
  useEffect(() => {
    if (!result || result.chunks.length === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'textarea' || tag === 'input' || tag === 'select' || breatheOpen) {
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveChunkIndex((prev) => Math.min(result.chunks.length - 1, prev + 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveChunkIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [breatheOpen, result]);

  const handleLoadSample = useCallback(
    (sampleId: string) => {
      speech.stop();
      const found = SAMPLE_LECTURES.find((s) => s.id === sampleId) || SAMPLE_LECTURES[0];
      setInputText(found.rawText);
      setResult(found.precomputed);
      setActiveChunkIndex(0);
      setAnsweredChecks({});
      setErrorMessage(null);
    },
    [speech],
  );

  const handleSimplify = useCallback(async () => {
    const trimmed = inputText.trim();
    if (trimmed.length < 20) return;

    speech.stop();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not analyze passage with AI.');
      }

      setResult(data as ClarityResponse);
      setActiveChunkIndex(0);
      setAnsweredChecks({});
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI simplification service.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, speech]);

  const handleUseFallback = useCallback(() => {
    speech.stop();
    const matchedSample = SAMPLE_LECTURES.find(
      (s) => s.rawText.trim() === inputText.trim(),
    );
    if (matchedSample) {
      setResult({ ...matchedSample.precomputed, source: 'fallback' });
    } else {
      setResult(buildFallbackChunks(inputText));
    }
    setActiveChunkIndex(0);
    setAnsweredChecks({});
    setErrorMessage(null);
  }, [inputText, speech]);

  const handleReset = useCallback(() => {
    speech.stop();
    setInputText('');
    setResult(null);
    setActiveChunkIndex(0);
    setAnsweredChecks({});
    setErrorMessage(null);
  }, [speech]);

  const handleAnswerCheck = useCallback((chunkId: string, optionIndex: number) => {
    setAnsweredChecks((prev) => ({ ...prev, [chunkId]: optionIndex }));
  }, []);

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${t.pageBg}`}>
      {/* Single-Row Three-Zone Top Bar */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-sm ${t.headerBg}`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#workspace"
            className={`font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${t.textPrimary} ${t.ringFocus}`}
          >
            ClarityRead
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a
              href="#workspace"
              className={`whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${t.textSecondary} ${t.ringFocus}`}
            >
              Workspace
            </a>
            <a
              href={result ? '#study-cards' : '#how-it-works'}
              className={`whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${t.textSecondary} ${t.ringFocus}`}
            >
              {result ? 'Study Cards' : 'How It Works'}
            </a>
            <a
              href="#accessibility-controls"
              className={`whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${t.textSecondary} ${t.ringFocus}`}
            >
              Accessibility
            </a>
            <button
              type="button"
              onClick={() => setBreatheOpen(true)}
              className={`whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${t.textSecondary} ${t.ringFocus}`}
            >
              Breathe Reset
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleLoadSample(SAMPLE_LECTURES[0].id)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${t.accentBg} ${t.accentBgHover} ${t.ringFocus}`}
            >
              Try Sample Lecture
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-6">
          <div id="accessibility-controls">
            <AccessibilityBar settings={settings} onChange={setSettings} />
          </div>

          <InputPanel
            text={inputText}
            onTextChange={setInputText}
            onSimplify={handleSimplify}
            onLoadSample={handleLoadSample}
            onUseFallback={handleUseFallback}
            onReset={handleReset}
            isLoading={isLoading}
            errorMessage={errorMessage}
            result={result}
            theme={settings.theme}
          />

          {result && result.chunks.length > 0 ? (
            <>
              <ChunkReader
                title={result.title}
                source={result.source}
                chunks={result.chunks}
                settings={settings}
                activeIndex={activeChunkIndex}
                onSelectChunk={setActiveChunkIndex}
                answeredChecks={answeredChecks}
                onAnswerCheck={handleAnswerCheck}
                speech={speech}
              />

              <FocusFooter
                result={result}
                activeIndex={activeChunkIndex}
                answeredChecks={answeredChecks}
                theme={settings.theme}
                onOpenBreathe={() => setBreatheOpen(true)}
              />
            </>
          ) : (
            <section
              id="how-it-works"
              aria-label="How ClarityRead supports neurodivergent learners"
              className="grid gap-4 md:grid-cols-3"
            >
              <div className={`rounded-2xl border p-6 ${t.surfaceBg}`}>
                <p className={`font-mono text-xs font-medium ${t.accentText}`}>01 · Working Memory</p>
                <h2 className={`mt-2 font-display text-base font-semibold ${t.textPrimary}`}>
                  Cognitive Chunking
                </h2>
                <p className={`mt-1.5 text-sm leading-relaxed ${t.textSecondary}`}>
                  Dense paragraphs are broken into 2–4 sentence study cards with a plain-English
                  takeaway so you never lose the thread mid-sentence.
                </p>
              </div>

              <div className={`rounded-2xl border p-6 ${t.surfaceBg}`}>
                <p className={`font-mono text-xs font-medium ${t.accentText}`}>02 · Sensory Comfort</p>
                <h2 className={`mt-2 font-display text-base font-semibold ${t.textPrimary}`}>
                  Free Read-Aloud &amp; Ruler
                </h2>
                <p className={`mt-1.5 text-sm leading-relaxed ${t.textSecondary}`}>
                  Pair Warm Paper backgrounds and dyslexia-friendly spacing with synchronized Web
                  Speech audio and a keyboard-navigable Reading Ruler.
                </p>
              </div>

              <div className={`rounded-2xl border p-6 ${t.surfaceBg}`}>
                <p className={`font-mono text-xs font-medium ${t.accentText}`}>03 · Active Recall</p>
                <h2 className={`mt-2 font-display text-base font-semibold ${t.textPrimary}`}>
                  Jargon &amp; Self-Checks
                </h2>
                <p className={`mt-1.5 text-sm leading-relaxed ${t.textSecondary}`}>
                  Tap underlined terms for instant plain-English definitions and verify your grasp
                  with a 1-click comprehension check on every card.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className={`border-t py-6 ${t.border}`}>
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className={t.textMuted}>
            ClarityRead · Accessible academic reading built for neurodivergent learners
          </p>
          <p className={t.textMuted}>
            Free browser read-aloud · No paywalls · Built for Ryze Hacks 2026
          </p>
        </div>
      </footer>

      {breatheOpen && (
        <BreatheModal theme={settings.theme} onClose={() => setBreatheOpen(false)} />
      )}
    </div>
  );
}
