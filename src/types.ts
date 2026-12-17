export type ReaderTheme = 'light' | 'paper' | 'dark';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

export interface JargonTerm {
  term: string;
  definition: string;
  analogy?: string;
}

export interface ComprehensionCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyChunk {
  id: string;
  index: number;
  title: string;
  takeaway: string;
  body: string;
  estimatedSeconds: number;
  jargon: JargonTerm[];
  check: ComprehensionCheck;
}

export interface ClarityResponse {
  title: string;
  source: 'ai' | 'sample' | 'fallback';
  originalWordCount: number;
  chunks: StudyChunk[];
}

export interface ReaderSettings {
  theme: ReaderTheme;
  dyslexiaSpacing: boolean;
  fontSize: FontSize;
  readingRuler: boolean;
  speechRate: number;
}
