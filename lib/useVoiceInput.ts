"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

type RecognitionResult = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type RecognitionErrorEvent = { error?: string };

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionCtor = new () => Recognition;
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionCtor;
  webkitSpeechRecognition?: RecognitionCtor;
};

function getCtor(): RecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

const subscribeNothing = () => () => {};

function messageFor(code: string | undefined): string | null {
  switch (code) {
    case "aborted":
      return null;
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access is blocked. Allow it for this site in your browser settings.";
    case "no-speech":
      return "Didn't catch that. Tap the mic and try again.";
    case "audio-capture":
      return "No microphone was found.";
    case "network":
      return "Voice input needs an internet connection.";
    default:
      return "Voice input failed. Please try again.";
  }
}

type Options = {
  lang?: string;
  /** Called with the final transcript once the person stops speaking. */
  onResult: (transcript: string) => void;
  /** Called while they are still speaking, with the words heard so far. */
  onInterim?: (transcript: string) => void;
};

/**
 * Browser speech-to-text with clear feedback: tap to start, tap again to stop,
 * and a readable `error` whenever the browser refuses (blocked mic, no https,
 * unsupported browser, nothing heard).
 */
export function useVoiceInput({ lang = "en-IN", onResult, onInterim }: Options) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supported = useSyncExternalStore(subscribeNothing, () => Boolean(getCtor()), () => false);

  const recognitionRef = useRef<Recognition | null>(null);
  const onResultRef = useRef(onResult);
  const onInterimRef = useRef(onInterim);

  useEffect(() => {
    onResultRef.current = onResult;
    onInterimRef.current = onInterim;
  });

  useEffect(() => () => recognitionRef.current?.abort(), []);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const toggle = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const Ctor = getCtor();
    if (!Ctor) {
      setError("Voice input isn't supported in this browser. Try Chrome, Edge or Safari.");
      return;
    }
    if (!window.isSecureContext) {
      setError("Voice input needs a secure (https) connection.");
      return;
    }

    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let heard = false;
    let failed = false;

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += text;
        else interimText += text;
      }

      if (finalText.trim()) {
        heard = true;
        onResultRef.current(finalText.trim());
        recognition.stop();
      } else if (interimText.trim()) {
        onInterimRef.current?.(interimText.trim());
      }
    };
    recognition.onerror = (event) => {
      failed = true;
      const message = messageFor(event.error);
      if (message) setError(message);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
      if (!heard && !failed) setError("Didn't catch that. Tap the mic and try again.");
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setError(null);
      setListening(true);
    } catch {
      setError("Couldn't start the microphone. Please try again.");
    }
  }, [lang]);

  return { supported, listening, error, toggle };
}
