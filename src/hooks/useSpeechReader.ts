import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechReaderState {
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  activeChunkId: string | null;
  activeCharIndex: number;
  play: (chunkId: string, text: string, rate: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export function useSpeechReader(): SpeechReaderState {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeChunkId, setActiveChunkId] = useState<string | null>(null);
  const [activeCharIndex, setActiveCharIndex] = useState(-1);

  const fallbackTimerRef = useRef<number | null>(null);
  const boundarySeenRef = useRef(false);

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearFallbackTimer();
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveChunkId(null);
    setActiveCharIndex(-1);
  }, [clearFallbackTimer, isSupported]);

  const pause = useCallback(() => {
    if (!isSupported || !isSpeaking) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
    clearFallbackTimer();
  }, [clearFallbackTimer, isSpeaking, isSupported]);

  const resume = useCallback(() => {
    if (!isSupported || !isPaused) return;
    window.speechSynthesis.resume();
    setIsPaused(false);
  }, [isPaused, isSupported]);

  const play = useCallback(
    (chunkId: string, text: string, rate: number) => {
      if (!isSupported || !text.trim()) return;

      clearFallbackTimer();
      window.speechSynthesis.cancel();
      boundarySeenRef.current = false;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.startsWith('en') && v.localService) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
        setActiveChunkId(chunkId);
        setActiveCharIndex(0);

        // Fallback word-progression timer if a platform voice does not emit onboundary events
        const wordMatches = [...text.matchAll(/\S+/g)].map((m) => m.index ?? 0);
        let pointer = 0;
        const msPerWord = Math.max(180, Math.round(370 / rate));
        fallbackTimerRef.current = window.setInterval(() => {
          if (boundarySeenRef.current) {
            clearFallbackTimer();
            return;
          }
          pointer += 1;
          if (pointer < wordMatches.length) {
            setActiveCharIndex(wordMatches[pointer]);
          } else {
            clearFallbackTimer();
          }
        }, msPerWord);
      };

      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          boundarySeenRef.current = true;
          clearFallbackTimer();
          setActiveCharIndex(event.charIndex);
        }
      };

      utterance.onend = () => {
        clearFallbackTimer();
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveChunkId(null);
        setActiveCharIndex(-1);
      };

      utterance.onerror = () => {
        clearFallbackTimer();
        setIsSpeaking(false);
        setIsPaused(false);
        setActiveChunkId(null);
        setActiveCharIndex(-1);
      };

      setActiveChunkId(chunkId);
      setIsSpeaking(true);
      setIsPaused(false);
      window.speechSynthesis.speak(utterance);
    },
    [clearFallbackTimer, isSupported],
  );

  useEffect(() => {
    return () => {
      clearFallbackTimer();
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearFallbackTimer, isSupported]);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    activeChunkId,
    activeCharIndex,
    play,
    pause,
    resume,
    stop,
  };
}
