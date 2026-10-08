"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaArrowRight, FaCamera, FaCircleCheck, FaImage, FaLeaf, FaRotate, FaTriangleExclamation, FaXmark } from "react-icons/fa6";

type Match = { id: string; slug: string; title: string; summary: string | null; knowledge_type: string; evidence_status: string };
type Result = { identified_name: string; scientific_name: string; confidence: "low" | "medium" | "high"; observations: string[]; safety_note: string };

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState("");

  useEffect(() => () => stopCamera(), []);

  async function startCamera() {
    setError("");
    setStarting(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access is not supported in this browser. Use Upload Photo instead.");
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open the camera.");
      setCameraReady(false);
    } finally {
      setStarting(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraReady(false);
  }

  function captureFrame() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;
    const max = 1400;
    const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setImage(canvas.toDataURL("image/jpeg", 0.82));
    stopCamera();
    setResult(null);
    setMatches([]);
    setError("");
  }

  function handleFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result));
      setResult(null);
      setMatches([]);
      setError("");
    };
    reader.readAsDataURL(file);
  }

  async function scan() {
    if (!image || scanning) return;
    setScanning(true);
    setError("");
    try {
      const response = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Scanner AI request failed.");
      setResult(data.analysis);
      setMatches(data.matches ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scanner AI is unavailable right now.");
    } finally {
      setScanning(false);
    }
  }

  function reset() {
    setImage(null); setResult(null); setMatches([]); setError("");
  }

  return (
    <main id="main" className="tipri-page">
      <div className="tipri-heading"><h1>Scan & Learn</h1><p>Take a clear photo of a plant and let Tipri AI analyze it, then connect the result to documented knowledge.</p></div>

      <div className="scanner-wrapper">
        <div className="scanner">
          {image ? <img src={image} alt="Plant selected for Tipri AI analysis" className="scanner-preview" /> : <video ref={videoRef} playsInline muted className={`scanner-video ${cameraReady ? "is-live" : ""}`} />}
          <canvas ref={canvasRef} className="hidden" />
          <div className="scan-frame" aria-hidden><i className="scan-corner c1"/><i className="scan-corner c2"/><i className="scan-corner c3"/><i className="scan-corner c4"/></div>
          <div className="scan-text">
            <p>{image ? "Photo ready for AI analysis" : cameraReady ? "Center the plant inside the frame" : "Use your camera or upload a plant photo"}</p>
            {!image && cameraReady ? <button type="button" className="btn-brand" onClick={captureFrame}><FaCamera/> Capture photo</button> : !image ? <div className="flex flex-wrap justify-center gap-2"><button type="button" className="btn-brand" disabled={starting} onClick={startCamera}><FaCamera/> {starting ? "Opening camera…" : "Open camera"}</button><button type="button" className="btn-outline" onClick={() => fileRef.current?.click()}><FaImage/> Upload photo</button></div> : <div className="flex flex-wrap justify-center gap-2"><button type="button" className="btn-brand" disabled={scanning} onClick={scan}>{scanning ? "Analyzing…" : "Identify with AI"}</button><button type="button" className="btn-outline" disabled={scanning} onClick={reset}><FaRotate/> Retake</button></div>}
          </div>
          {cameraReady && <button type="button" aria-label="Close camera" onClick={stopCamera} className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur"><FaXmark/></button>}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />

        {error && <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        {result && <section className="mt-5 rounded-[1.75rem] border border-line bg-surface p-5 shadow-sm sm:p-6" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[.16em] text-brand">AI identification</p><h2 className="mt-1 text-2xl font-black text-ink">{result.identified_name}</h2>{result.scientific_name && <p className="mt-1 italic text-muted">{result.scientific_name}</p>}</div><span className="shrink-0 rounded-full bg-green-light px-3 py-1 text-xs font-bold capitalize text-brand"><FaCircleCheck className="mr-1 inline"/> {result.confidence} confidence</span></div>
          {result.observations.length > 0 && <ul className="mt-5 grid gap-2 text-sm leading-6 text-muted">{result.observations.map((item) => <li key={item} className="flex gap-2"><FaLeaf className="mt-1 shrink-0 text-brand"/>{item}</li>)}</ul>}
          <div className="mt-5 rounded-2xl bg-orange-light px-4 py-3 text-sm leading-6 text-ink"><FaTriangleExclamation className="mr-2 inline text-orange"/>{result.safety_note}</div>
        </section>}

        {matches.length > 0 && <section className="mt-5"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-ink">Related Tipri knowledge</h2><Link href="/explore" className="text-sm font-bold text-brand">Browse all <FaArrowRight className="ml-1 inline"/></Link></div><div className="grid gap-3 sm:grid-cols-2">{matches.map((match) => <Link key={match.id} href={`/explore/${match.slug}`} className="rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-brand/40"><p className="text-xs font-bold uppercase tracking-wider text-muted">{match.knowledge_type}</p><h3 className="mt-1 font-bold text-ink">{match.title}</h3>{match.summary && <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{match.summary}</p>}</Link>)}</div></section>}

        <div className="warning"><b><FaTriangleExclamation className="mr-1 inline"/>Safety:</b> AI identification is educational and can be wrong. Never consume, prepare, or use a plant medicinally based only on this scan. Verify with reliable sources and qualified local/scientific expertise.</div>
      </div>
    </main>
  );
}
