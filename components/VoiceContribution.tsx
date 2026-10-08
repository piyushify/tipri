"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaMicrophone, FaStop } from "react-icons/fa6";

type Result = ArrayLike<{ transcript: string }> & { isFinal: boolean };
type RecEvent = { resultIndex: number; results: ArrayLike<Result> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type Ctor = new () => Recognition;
type SpeechWindow = Window & { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };

const MAX_SECONDS = 600;

const LANGUAGES = [
  ["en-IN", "English (India)"],
  ["en-US", "English (US)"],
  ["hi-IN", "Hindi"],
  ["bn-IN", "Bengali"],
] as const;

function getCtor(): Ctor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

function fmt(total: number) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Speak a story or piece of knowledge and have it turned into text.
 * - Continuous dictation: keeps listening through pauses until you tap stop.
 * - Words appear live, and each finished sentence is appended to the form's text box,
 *   where it can be edited before submitting.
 * - Optionally keeps the original voice recording and attaches it as audio, which
 *   preserves the oral source (and covers languages the browser can't transcribe yet).
 */
export default function VoiceContribution({
  onTranscript,
  onAudio,
}: {
  onTranscript: (text: string) => void;
  onAudio: (file: File) => void;
}) {
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [lang, setLang] = useState<string>("en-IN");
  const [keepAudio, setKeepAudio] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const recRef = useRef<Recognition | null>(null);
  const wantRef = useRef(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onAudioRef = useRef(onAudio);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onAudioRef.current = onAudio;
  });

  useEffect(() => {
    setSupported(Boolean(getCtor()));
  }, []);

  const cleanup = useCallback(() => {
    wantRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    recRef.current?.abort();
    recRef.current = null;
    if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const stop = useCallback(() => {
    wantRef.current = false;
    recRef.current?.stop();
    if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    else streamRef.current?.getTracks().forEach((t) => t.stop());
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRecording(false);
    setInterim("");
  }, []);

  useEffect(() => {
    stopRef.current = stop;
  }, [stop]);

  async function start() {
    setError("");
    setNotice("");
    if (!window.isSecureContext) {
      setError("Voice needs a secure (https) connection. On a phone, open the site over https.");
      return;
    }
    const Ctor = getCtor();
    const canRecord = typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
    const recordAudio = keepAudio || (!Ctor && canRecord);

    if (!Ctor && !canRecord) {
      setError("This browser can't capture voice. Try Chrome, Edge or Safari.");
      return;
    }

    // Optional audio recording (kept as an attachment)
    if (recordAudio && canRecord) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorder.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          if (!chunksRef.current.length) return;
          const mime = (recorder.mimeType || "audio/webm").split(";")[0];
          const ext = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
          const file = new File(chunksRef.current, `voice-${Date.now()}.${ext}`, { type: mime });
          onAudioRef.current(file);
          setNotice("Voice recording attached below.");
        };
        recorder.start();
        mediaRef.current = recorder;
      } catch {
        setError("Microphone access is blocked. Allow it for this site in your browser settings.");
        return;
      }
    }

    if (Ctor) {
      const rec = new Ctor();
      rec.lang = lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          const text = r[0]?.transcript ?? "";
          if (r.isFinal) {
            if (text.trim()) onTranscriptRef.current(text.trim());
          } else interimText += text;
        }
        setInterim(interimText.trim());
      };
      rec.onerror = (event) => {
        const code = event.error;
        if (code === "no-speech" || code === "aborted") return;
        wantRef.current = false;
        if (code === "not-allowed" || code === "service-not-allowed")
          setError("Microphone access is blocked. Allow it for this site in your browser settings.");
        else if (code === "network") setError("Speech-to-text needs an internet connection.");
        else if (code === "audio-capture") setError("No microphone was found.");
        else setError("Voice input failed. Please try again.");
      };
      rec.onend = () => {
        // Browsers end the session after a pause; keep going until the person taps stop.
        if (wantRef.current) {
          try { rec.start(); return; } catch { /* fall through */ }
        }
        recRef.current = null;
        stopRef.current();
      };
      try {
        rec.start();
        recRef.current = rec;
      } catch {
        setError("Couldn't start the microphone. Please try again.");
        cleanup();
        return;
      }
    } else {
      setNotice("Speech-to-text isn't available in this browser, so your voice is being recorded. You can type the text yourself.");
    }

    wantRef.current = true;
    setSeconds(0);
    setRecording(true);
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) stopRef.current();
        return s + 1;
      });
    }, 1000);
  }

  return (
    <div className="mt-6 rounded-2xl border border-line bg-green-light/50 p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={recording ? stop : start}
          aria-pressed={recording}
          aria-label={recording ? "Stop recording" : "Start speaking"}
          className={`relative grid size-16 shrink-0 place-items-center rounded-full text-xl text-white shadow-md transition ${recording ? "bg-[#c85050]" : "bg-brand hover:bg-[#08452f]"}`}
        >
          {recording && <span className="absolute inset-0 animate-ping rounded-full bg-[#c85050]/40" aria-hidden />}
          <span className="relative">{recording ? <FaStop /> : <FaMicrophone />}</span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-ink">{recording ? "Listening… speak naturally" : "Tell it out loud"}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">
            {recording
              ? `${fmt(seconds)} · tap the square to stop. Your words are added to the text box below.`
              : "Share a story, a remedy, a practice or a name by speaking. We turn it into text you can edit."}
          </p>
        </div>
      </div>

      {recording && (
        <p className="mt-3 min-h-6 rounded-xl bg-surface px-3 py-2 text-sm italic text-muted" aria-live="polite">
          {interim || "…"}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-ink">
          Language
          <select
            value={lang}
            disabled={recording}
            onChange={(e) => setLang(e.target.value)}
            className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs text-ink disabled:opacity-50"
            style={{ fontSize: 13 }}
          >
            {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold text-ink">
          <input
            type="checkbox"
            checked={keepAudio}
            disabled={recording}
            onChange={(e) => setKeepAudio(e.target.checked)}
            className="size-4 accent-[#126b4b]"
          />
          Also attach my voice recording
        </label>
      </div>

      <p className="mt-3 text-[11px] leading-5 text-muted">
        Speech-to-text works best in the languages above. Khasi, Garo and Pnar aren&apos;t transcribed by browsers yet:
        speak in them with &quot;attach my voice recording&quot; turned on so your original voice is kept, then type or correct the text.
      </p>
      {!supported && <p className="mt-2 text-xs font-semibold text-muted">Live transcription isn&apos;t supported in this browser. Try Chrome, Edge or Safari.</p>}
      {notice && <p className="mt-2 text-xs font-semibold text-brand" role="status">{notice}</p>}
      {error && <p className="mt-2 text-xs font-semibold text-[#c85050]" role="alert">{error}</p>}
    </div>
  );
}
