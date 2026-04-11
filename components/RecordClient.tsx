"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Phase = "idle" | "recording" | "processing" | "error";

const BAR_COUNT = 9;

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];
  for (const t of candidates) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return undefined;
}

export function RecordClient() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [levels, setLevels] = useState<number[]>(() =>
    Array(BAR_COUNT).fill(0.15),
  );

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);
  const tickRef = useRef<number>(0);

  const stopVisualization = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  const cleanupStream = useCallback(() => {
    stopVisualization();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
    analyserRef.current = null;
  }, [stopVisualization]);

  useEffect(() => {
    return () => cleanupStream();
  }, [cleanupStream]);

  const loopLevels = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const buf = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(buf);
    const step = Math.max(1, Math.floor(buf.length / BAR_COUNT));
    const next: number[] = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      let sum = 0;
      for (let j = 0; j < step; j++) {
        sum += buf[i * step + j] ?? 0;
      }
      const avg = sum / step / 255;
      next.push(0.12 + avg * 0.88);
    }
    setLevels(next);
    rafRef.current = requestAnimationFrame(loopLevels);
  }, []);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorderRef.current = recorder;
      recorder.start(250);

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      analyserRef.current = analyser;
      loopLevels();

      setPhase("recording");
      setElapsedMs(0);
      const started = Date.now();
      tickRef.current = window.setInterval(() => {
        setElapsedMs(Date.now() - started);
      }, 250);
    } catch {
      setError("Microphone access was denied or unavailable.");
      setPhase("error");
    }
  };

  const stopRecording = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = 0;
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") {
      cleanupStream();
      setPhase("idle");
      return;
    }

    setPhase("processing");
    stopVisualization();

    rec.onstop = async () => {
      const mime = rec.mimeType || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: mime });
      chunksRef.current = [];
      recorderRef.current = null;
      cleanupStream();

      const ext = mime.includes("webm") ? "webm" : mime.includes("mp4") ? "m4a" : "webm";
      const file = new File([blob], `capture.${ext}`, { type: mime });

      try {
        const fd = new FormData();
        fd.set("audio", file);
        const res = await fetch("/api/process", { method: "POST", body: fd });
        let data: { id?: string; error?: string };
        try {
          data = (await res.json()) as { id?: string; error?: string };
        } catch {
          throw new Error("Invalid server response (not JSON)");
        }
        if (!res.ok) {
          throw new Error(data.error || "Processing failed");
        }
        if (!data.id) throw new Error("No note id returned");
        router.push(`/notes/${data.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
        setPhase("error");
      }
    };

    rec.stop();
  };

  const fmtTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  };

  return (
    <main className="relative flex min-h-[calc(100dvh-8rem)] flex-col items-center justify-center overflow-hidden px-6 pb-24 md:pb-16">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />

      {phase === "processing" && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-background/85 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div className="h-1 w-48 overflow-hidden rounded-full bg-surface-container-highest">
            <div className="h-full w-full shimmer-bg rounded-full" />
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-primary-dim">
            Structuring your note…
          </p>
        </div>
      )}

      <div className="z-10 mb-12 text-center">
        <p className="mb-4 text-xs uppercase tracking-[0.3em] text-on-surface-variant opacity-80">
          {phase === "recording"
            ? "System: Active engagement"
            : phase === "processing"
              ? "Processing"
              : "Ready when you are"}
        </p>
        <h1 className="font-sans text-3xl font-light tracking-tight text-white/90">
          {phase === "recording"
            ? "Capturing thought…"
            : phase === "processing"
              ? "Almost there…"
              : "Press record to begin"}
        </h1>
      </div>

      {error && phase === "error" && (
        <p className="z-10 mb-6 max-w-md text-center text-sm text-error">
          {error}
        </p>
      )}

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center justify-center">
        <div className="pointer-events-none absolute h-64 w-64 rounded-full border border-primary/20 opacity-20 animate-ping" />
        <div className="pointer-events-none absolute h-48 w-48 rounded-full border border-primary-container/10 animate-pulse" />

        <div className="flex h-36 items-end justify-center gap-1.5 md:gap-2">
          {levels.slice(0, 4).map((h, i) => (
            <div
              key={`L${i}`}
              className="w-1 rounded-sm bg-gradient-to-t from-primary to-primary-container md:w-1.5"
              style={{
                height: `${Math.max(10, h * 120)}px`,
                opacity: phase === "recording" ? 1 : 0.35,
                transition: "height 80ms ease-out",
              }}
            />
          ))}
          <div
            className={`mx-3 flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-surface-container-highest shadow-[var(--shadow-mic-glow)] transition-transform md:mx-6 ${
              phase === "recording" ? "scale-100" : "scale-95 opacity-80"
            }`}
          >
            <span
              className="material-symbols-outlined text-5xl text-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              mic
            </span>
          </div>
          {levels.slice(4).map((h, i) => (
            <div
              key={`R${i}`}
              className="w-1 rounded-sm bg-gradient-to-t from-primary to-primary-container md:w-1.5"
              style={{
                height: `${Math.max(10, h * 120)}px`,
                opacity: phase === "recording" ? 1 : 0.35,
                transition: "height 80ms ease-out",
              }}
            />
          ))}
        </div>
      </div>

      <div className="z-10 mt-12 flex h-10 items-center">
        {phase === "recording" && (
          <div className="flex items-center gap-2 rounded-full border border-outline-variant/10 bg-surface-container-low/50 px-4 py-2 backdrop-blur-xl">
            <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            <p className="text-sm uppercase tracking-wide text-on-surface-variant">
              {fmtTime(elapsedMs)}
            </p>
          </div>
        )}
      </div>

      <div className="z-10 mt-10 flex w-full justify-center">
        {phase === "idle" || phase === "error" ? (
          <button
            type="button"
            onClick={() => {
              setPhase("idle");
              setError(null);
              void startRecording();
            }}
            className="group flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-primary to-primary-container px-10 py-5 shadow-[0_20px_40px_rgba(0,106,110,0.3)] transition-transform hover:scale-[1.02] active:scale-95"
          >
            <span
              className="material-symbols-outlined text-2xl text-on-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              mic
            </span>
            <span className="font-sans text-sm font-bold uppercase tracking-widest text-on-primary">
              Start recording
            </span>
          </button>
        ) : phase === "recording" ? (
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-primary to-primary-container px-10 py-5 shadow-[0_20px_40px_rgba(0,106,110,0.3)] transition-transform hover:scale-[1.02] active:scale-95"
          >
            <span
              className="material-symbols-outlined text-2xl text-on-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              stop
            </span>
            <span className="font-sans text-sm font-bold uppercase tracking-widest text-on-primary">
              Stop recording
            </span>
          </button>
        ) : null}
      </div>
    </main>
  );
}
