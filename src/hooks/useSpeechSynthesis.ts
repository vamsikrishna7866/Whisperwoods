import { useRef, useState, useCallback, useEffect } from 'react';

export function splitIntoSentences(text: string): string[] {
  // Split on sentence-ending punctuation (including Indic punctuation) while keeping delimiters
  const parts = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?।॥])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0 ? parts : [text];
}

interface UseSpeechSynthesisOptions {
  lang: string;
  onSentenceStart?: (index: number) => void;
  onEnd?: () => void;
}

export function useSpeechSynthesis({ lang, onSentenceStart, onEnd }: UseSpeechSynthesisOptions) {
  const [speaking, setSpeaking] = useState(false);
  const [currentSentence, setCurrentSentence] = useState(-1);
  const sentencesRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const cancelledRef = useRef(false);
  const onSentenceStartRef = useRef(onSentenceStart);
  const onEndRef = useRef(onEnd);
  const langRef = useRef(lang);

  useEffect(() => {
    onSentenceStartRef.current = onSentenceStart;
  }, [onSentenceStart]);

  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const pickVoice = useCallback((langCode: string): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;

    // Try exact match first, then language prefix
    const exact = voices.find((v) => v.lang === langCode);
    if (exact) return exact;

    const langPrefix = langCode.split('-')[0];
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
    return prefixMatch || voices[0];
  }, []);

  const speakNext = useCallback(() => {
    if (cancelledRef.current) return;
    if (indexRef.current >= sentencesRef.current.length) {
      setSpeaking(false);
      setCurrentSentence(-1);
      onEndRef.current?.();
      return;
    }

    const idx = indexRef.current;
    const sentence = sentencesRef.current[idx];
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = langRef.current;
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    const voice = pickVoice(langRef.current);
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      setCurrentSentence(idx);
      onSentenceStartRef.current?.(idx);
    };

    utterance.onend = () => {
      if (cancelledRef.current) return;
      indexRef.current += 1;
      speakNext();
    };

    utterance.onerror = () => {
      if (cancelledRef.current) return;
      indexRef.current += 1;
      speakNext();
    };

    window.speechSynthesis.speak(utterance);
  }, [pickVoice]);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      cancelledRef.current = false;

      const sentences = splitIntoSentences(text);
      sentencesRef.current = sentences;
      indexRef.current = 0;
      setSpeaking(true);
      speakNext();
    },
    [speakNext]
  );

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setCurrentSentence(-1);
  }, []);

  // Resume if paused (Chrome bug: synthesis pauses on long text)
  const resume = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.resume();
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { speaking, currentSentence, speak, stop, resume };
}

// Helper: trigger voices to load (Chrome loads them async)
export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    const handler = () => {
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', handler, { once: true });
    // Fallback timeout
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 1000);
  });
}
