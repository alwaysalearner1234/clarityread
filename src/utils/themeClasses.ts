import type { FontSize, ReaderTheme } from '../types.ts';

export interface ThemeTokens {
  pageBg: string;
  headerBg: string;
  surfaceBg: string;
  surfaceElevated: string;
  calloutBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentBgHover: string;
  accentText: string;
  accentSoftBg: string;
  accentBorder: string;
  segmentedBg: string;
  segmentedActive: string;
  jargonInline: string;
  jargonInlineActive: string;
  wordHighlight: string;
  ringFocus: string;
}

export const THEME_TOKENS: Record<ReaderTheme, ThemeTokens> = {
  light: {
    pageBg: 'bg-[#F8FAFC] text-slate-900',
    headerBg: 'bg-white/95 border-slate-200',
    surfaceBg: 'bg-white border-slate-200',
    surfaceElevated: 'bg-slate-50 border-slate-200',
    calloutBg: 'bg-sky-50/70 border-sky-200/80',
    border: 'border-slate-200',
    textPrimary: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-500',
    accentBg: 'bg-sky-700 text-white',
    accentBgHover: 'hover:bg-sky-800',
    accentText: 'text-sky-700',
    accentSoftBg: 'bg-sky-50 text-sky-900',
    accentBorder: 'border-sky-300',
    segmentedBg: 'bg-slate-100 border-slate-200',
    segmentedActive: 'bg-white text-slate-900 shadow-xs border-slate-200',
    jargonInline:
      'underline decoration-sky-600/70 decoration-2 underline-offset-4 bg-sky-50/80 text-sky-950 hover:bg-sky-100',
    jargonInlineActive:
      'underline decoration-sky-700 decoration-2 underline-offset-4 bg-sky-200/80 text-slate-950',
    wordHighlight: 'bg-amber-200/85 text-slate-950 rounded-xs px-0.5',
    ringFocus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2',
  },
  paper: {
    pageBg: 'bg-[#FAF6EE] text-[#241F19]',
    headerBg: 'bg-[#FAF6EE]/95 border-[#E6DEC8]',
    surfaceBg: 'bg-[#FFFDF8] border-[#E6DEC8]',
    surfaceElevated: 'bg-[#F3ECE0] border-[#E2D8C3]',
    calloutBg: 'bg-[#EEF4F2] border-[#C9DBD6]',
    border: 'border-[#E6DEC8]',
    textPrimary: 'text-[#241F19]',
    textSecondary: 'text-[#3F382F]',
    textMuted: 'text-[#6A6053]',
    accentBg: 'bg-[#1D5B79] text-[#FFFDF8]',
    accentBgHover: 'hover:bg-[#16475F]',
    accentText: 'text-[#1D5B79]',
    accentSoftBg: 'bg-[#E9F1F4] text-[#153D52]',
    accentBorder: 'border-[#9CC0D0]',
    segmentedBg: 'bg-[#EFE8D8] border-[#E2D8C3]',
    segmentedActive: 'bg-[#FFFDF8] text-[#241F19] shadow-xs border-[#D9CEB6]',
    jargonInline:
      'underline decoration-[#1D5B79]/75 decoration-2 underline-offset-4 bg-[#E9F1F4]/80 text-[#153D52] hover:bg-[#DCEAF0]',
    jargonInlineActive:
      'underline decoration-[#1D5B79] decoration-2 underline-offset-4 bg-[#CDE2EC] text-[#112F3F]',
    wordHighlight: 'bg-[#F4D58D] text-[#1F1A14] rounded-xs px-0.5',
    ringFocus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5B79] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6EE]',
  },
  dark: {
    pageBg: 'bg-[#0B1120] text-slate-100 tracking-[0.01em]',
    headerBg: 'bg-[#0B1120]/95 border-slate-800',
    surfaceBg: 'bg-[#111827] border-slate-800',
    surfaceElevated: 'bg-[#182235] border-slate-700',
    calloutBg: 'bg-sky-950/50 border-sky-800/70',
    border: 'border-slate-800',
    textPrimary: 'text-slate-100',
    textSecondary: 'text-slate-200',
    textMuted: 'text-slate-400',
    accentBg: 'bg-sky-400 text-slate-950',
    accentBgHover: 'hover:bg-sky-300',
    accentText: 'text-sky-300',
    accentSoftBg: 'bg-sky-950/70 text-sky-100',
    accentBorder: 'border-sky-600/70',
    segmentedBg: 'bg-slate-900 border-slate-800',
    segmentedActive: 'bg-slate-800 text-white border-slate-700',
    jargonInline:
      'underline decoration-sky-400/80 decoration-2 underline-offset-4 bg-sky-900/50 text-sky-100 hover:bg-sky-800/60',
    jargonInlineActive:
      'underline decoration-sky-300 decoration-2 underline-offset-4 bg-sky-800/80 text-white',
    wordHighlight: 'bg-amber-400 text-slate-950 rounded-xs px-0.5',
    ringFocus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120]',
  },
};

export const FONT_SIZE_CLASSES: Record<FontSize, { body: string; takeaway: string; heading: string }> = {
  sm: {
    body: 'text-[15px] leading-[1.65]',
    takeaway: 'text-sm leading-relaxed',
    heading: 'text-lg',
  },
  md: {
    body: 'text-[16px] leading-[1.75]',
    takeaway: 'text-[15px] leading-relaxed',
    heading: 'text-xl',
  },
  lg: {
    body: 'text-[18px] leading-[1.8]',
    takeaway: 'text-base leading-relaxed',
    heading: 'text-[22px]',
  },
  xl: {
    body: 'text-[20px] leading-[1.85]',
    takeaway: 'text-[17px] leading-relaxed',
    heading: 'text-2xl',
  },
};
