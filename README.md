# ClarityRead

> Turn dense academic walls of text into calm, dyslexia- and ADHD-friendly learning chunks.

Built for **Ryze Hacks 2026** (Themes: *AI in Education*, *Accessible Education*, and *Student Wellbeing & Productivity*).

## Why ClarityRead?

Reading dense textbooks and lecture transcripts often fails students not because of a lack of effort, but because **working memory gets overloaded** trying to hold complex clauses while decoding unfamiliar jargon. Existing tools either lock synchronized audio behind $139/year paywalls, lock features inside proprietary ecosystems, or only alter font styling without reducing cognitive load.

ClarityRead combines visual ergonomics, free synchronized read-aloud, AI cognitive chunking, inline plain-English jargon definitions, and active recall in one zero-lock-in web app.

## Key Features

1. **AI Cognitive Chunking (`/api/analyze`)**
   - Splits dense academic prose into 3–6 calm micro-cards (2–4 sentences each) with a 1-sentence plain-English takeaway.
   - Includes a **Before / After Cognitive Load** summary comparing the original wall of text to the structured study cards.
2. **Free Synchronized Read-Aloud (`window.speechSynthesis`)**
   - Play, Pause, Resume, Stop, and speed controls (`0.8x` to `1.5x`) with live word highlighting on every chunk.
3. **Dyslexia & Focus Accessibility Bar**
   - Instant switches for **Clean Light**, **Warm Paper (`#FAF6EE`)**, and **High-Contrast Dark** themes.
   - **Dyslexia Spacing** toggle (wide letter/word spacing and `1.9` line-height paired with `Lexend`).
   - **Reading Ruler** that dims non-active chunks (`opacity-35`) with `ArrowUp` / `ArrowDown` keyboard navigation.
4. **Interactive Inline Jargon Definitions & Active Recall**
   - Clickable underlined terms open plain-English definitions and analogies right inside the study card.
   - Every chunk includes a 1-click **Check My Understanding** multiple-choice question with encouraging feedback.
5. **30-Second Breathe Reset & Markdown Export**
   - Guided `Inhale 4s · Hold 4s · Exhale 4s` breathing reset modal to reduce study overwhelm.
   - 1-click **Copy as Markdown** export for Notion or Obsidian.
6. **Zero-Failure Demo Mode**
   - Includes curated 1-click sample lectures (**OS Deadlocks** and **Cellular Respiration**) plus an offline deterministic chunker if no API key is configured.

## Local Setup

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY to .env
npm run dev
```

Open `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm start
```

## Tools, APIs & AI Models Used

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`
- **Typography:** Google Fonts (`Plus Jakarta Sans`, `Lexend`, `IBM Plex Mono`)
- **Backend / Serverless:** Express (`server.ts`) & Vercel Serverless Handler (`api/analyze.ts`)
- **AI Model & SDK:** Google `@google/genai` Interactions API using `gemini-4-hydrogen` with structured JSON schema output
- **Browser APIs:** Web Speech API (`window.speechSynthesis`), Clipboard API, `localStorage` for theme/spacing preferences
