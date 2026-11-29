import { useRef, useState, useCallback, useEffect } from 'react';

// Minimal type declarations for the Web Speech Recognition API
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return (w.SpeechRecognition || w.webkitSpeechRecognition) || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognition() !== null;
}

interface UseSpeechRecognitionOptions {
  lang: string;
  onFinalResult?: (text: string) => void;
}

export function useSpeechRecognition({ lang, onFinalResult }: UseSpeechRecognitionOptions) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalRef = useRef('');
  const onFinalRef = useRef(onFinalResult);
  const shouldRestartRef = useRef(false);

  useEffect(() => {
    onFinalRef.current = onFinalResult;
  }, [onFinalResult]);

  const stop = useCallback(() => {
    shouldRestartRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const SR = getSpeechRecognition();
    if (!SR) {
      setError('Your browser does not support voice recognition. Please use Chrome, Edge, or Safari.');
      return;
    }

    setError(null);
    finalRef.current = '';
    setTranscript('');
    setInterimTranscript('');

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    const recognition = new SR();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) {
          finalRef.current += text;
        } else {
          interim += text;
        }
      }
      setTranscript(finalRef.current);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'no-speech' || event.error === 'aborted') {
        return;
      }
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Microphone access denied. Please allow microphone permission in your browser settings.');
        setListening(false);
        shouldRestartRef.current = false;
        return;
      }
      if (event.error === 'network') {
        setError('Network error during speech recognition. Please check your connection.');
        setListening(false);
        shouldRestartRef.current = false;
        return;
      }
      setError(`Voice recognition error: ${event.error}`);
    };

    recognition.onend = () => {
      // If we had final results, deliver them
      const finalText = finalRef.current.trim();
      if (finalText) {
        setInterimTranscript('');
        onFinalRef.current?.(finalText);
      }

      // Auto-restart if still in listening mode (Chrome stops after pauses)
      if (shouldRestartRef.current) {
        try {
          recognition.start();
        } catch {
          setListening(false);
          shouldRestartRef.current = false;
        }
      } else {
        setListening(false);
      }
    };

    recognitionRef.current = recognition;
    shouldRestartRef.current = true;

    try {
      recognition.start();
    } catch {
      // start() can throw if already started; ignore
    }
  }, [lang]);

  // Stop the "speak to tell" session and deliver whatever final text was captured
  const finish = useCallback(() => {
    shouldRestartRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
    const finalText = finalRef.current.trim();
    if (finalText) {
      onFinalRef.current?.(finalText);
    }
  }, []);

  useEffect(() => {
    return () => {
      shouldRestartRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return { listening, transcript, interimTranscript, error, start, stop, finish, setError };
}
