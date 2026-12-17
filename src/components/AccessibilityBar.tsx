import { AlignJustify, Eye, Gauge, Moon, Sun, BookOpen } from 'lucide-react';
import type { FontSize, ReaderSettings, ReaderTheme } from '../types.ts';
import { THEME_TOKENS } from '../utils/themeClasses.ts';

interface AccessibilityBarProps {
  settings: ReaderSettings;
  onChange: (next: ReaderSettings) => void;
}

const THEMES: Array<{ value: ReaderTheme; label: string; icon: 'sun' | 'paper' | 'moon' }> = [
  { value: 'light', label: 'Clean Light', icon: 'sun' },
  { value: 'paper', label: 'Warm Paper', icon: 'paper' },
  { value: 'dark', label: 'High Contrast', icon: 'moon' },
];

const FONT_SIZES: Array<{ value: FontSize; label: string }> = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
  { value: 'xl', label: 'XL' },
];

const SPEECH_RATES = [0.8, 1.0, 1.25, 1.5];

export function AccessibilityBar({ settings, onChange }: AccessibilityBarProps) {
  const t = THEME_TOKENS[settings.theme];

  return (
    <section
      aria-label="Reading accessibility controls"
      className={`rounded-xl border px-4 py-3 ${t.surfaceBg} transition-colors`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Theme Selector */}
        <div className="flex items-center gap-2.5">
          <span className={`text-xs font-medium whitespace-nowrap ${t.textMuted}`}>Surface</span>
          <div
            role="group"
            aria-label="Color theme"
            className={`inline-flex items-center gap-1 rounded-lg border p-1 ${t.segmentedBg}`}
          >
            {THEMES.map((item) => {
              const active = settings.theme === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChange({ ...settings, theme: item.value })}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.ringFocus} ${
                    active ? t.segmentedActive : `${t.textSecondary} hover:opacity-80`
                  }`}
                >
                  {item.icon === 'sun' && <Sun className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item.icon === 'paper' && <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item.icon === 'moon' && <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Typography & Focus Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Font Size */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium whitespace-nowrap ${t.textMuted}`}>Text Size</span>
            <div
              role="group"
              aria-label="Font size"
              className={`inline-flex items-center gap-0.5 rounded-lg border p-1 ${t.segmentedBg}`}
            >
              {FONT_SIZES.map((sz) => {
                const active = settings.fontSize === sz.value;
                return (
                  <button
                    key={sz.value}
                    type="button"
                    onClick={() => onChange({ ...settings, fontSize: sz.value })}
                    aria-pressed={active}
                    className={`min-w-8 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.ringFocus} ${
                      active ? t.segmentedActive : `${t.textSecondary} hover:opacity-80`
                    }`}
                  >
                    {sz.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dyslexia Spacing Toggle */}
          <button
            type="button"
            onClick={() => onChange({ ...settings, dyslexiaSpacing: !settings.dyslexiaSpacing })}
            aria-pressed={settings.dyslexiaSpacing}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.ringFocus} ${
              settings.dyslexiaSpacing
                ? `${t.accentSoftBg} ${t.accentBorder}`
                : `${t.surfaceElevated} ${t.textSecondary}`
            }`}
          >
            <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dyslexia Spacing: {settings.dyslexiaSpacing ? 'On' : 'Off'}</span>
          </button>

          {/* Reading Ruler Toggle */}
          <button
            type="button"
            onClick={() => onChange({ ...settings, readingRuler: !settings.readingRuler })}
            aria-pressed={settings.readingRuler}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${t.ringFocus} ${
              settings.readingRuler
                ? `${t.accentSoftBg} ${t.accentBorder}`
                : `${t.surfaceElevated} ${t.textSecondary}`
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reading Ruler: {settings.readingRuler ? 'On' : 'Off'}</span>
          </button>

          {/* Speech Speed */}
          <div className="flex items-center gap-2">
            <Gauge className={`h-3.5 w-3.5 ${t.textMuted}`} aria-hidden="true" />
            <span className={`text-xs font-medium whitespace-nowrap ${t.textMuted}`}>Voice</span>
            <div
              role="group"
              aria-label="Speech speed"
              className={`inline-flex items-center gap-0.5 rounded-lg border p-1 ${t.segmentedBg}`}
            >
              {SPEECH_RATES.map((rate) => {
                const active = settings.speechRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onChange({ ...settings, speechRate: rate })}
                    aria-pressed={active}
                    className={`rounded-md px-2 py-1 text-xs font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors ${t.ringFocus} ${
                      active ? t.segmentedActive : `${t.textSecondary} hover:opacity-80`
                    }`}
                  >
                    {rate}x
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
