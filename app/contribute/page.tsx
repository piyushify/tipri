"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import VoiceContribution from "@/components/VoiceContribution";
import { FaBookOpen, FaCamera, FaPaperPlane, FaQuoteLeft } from "react-icons/fa6";

const types = [
  ["new_entry", "Document new knowledge", "A plant, crop, practice, food, language term, craft, or other knowledge."],
  ["story", "Share a community story", "An oral history, memory, tradition, recipe story, or experience from a community."],
  ["field_note", "Add a field observation", "What you saw, where you saw it, when, and who helped document it."],
  ["translation", "Add a local name or translation", "Khasi, Garo, Pnar, English, scientific names, pronunciations, or meanings."],
  ["correction", "Correct an existing record", "Point out missing context, an error, or something that needs a more careful explanation."],
  ["source", "Share a source or reference", "A book, paper, archive, interview, institution, or other useful reference."],
  ["media", "Share photo, audio, or video context", "A plant photo, demonstration, recording, interview, or other supporting evidence."],
] as const;

export default function ContributePage() {
  const router = useRouter();
  const [type, setType] = useState("new_entry");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [locality, setLocality] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!content.trim() || busy) return;
    setBusy(true); setStatus("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/signin?next=/contribute"); setBusy(false); return; }

    const preparedMedia = files.map((file) => ({
      file,
      type: (file.type.startsWith("image/") ? "image" : file.type.startsWith("audio/") ? "audio" : "video") as "image" | "audio" | "video",
      path: `${user.id}/${Date.now()}-${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`,
    }));

    const { data: contribution, error } = await supabase.from("knowledge_contributions").insert({
      contributor_id: user.id,
      contribution_type: type,
      title: title.trim() || null,
      content: content.trim(),
      locality: locality.trim() || null,
    }).select("id").single();

    if (error || !contribution) {
      setStatus(error ? `Could not submit your contribution: ${error.message}` : "Could not create the contribution.");
      setBusy(false);
      return;
    }

    let mediaWarning = "";
    if (preparedMedia.length) {
      for (const item of preparedMedia) {
        const { error: uploadError } = await supabase.storage.from("contribution-media").upload(item.path, item.file, { upsert: false });
        if (uploadError) { mediaWarning = ` Contribution saved, but ${item.file.name} could not be uploaded.`; continue; }
        const { error: mediaError } = await supabase.from("knowledge_contribution_media").insert({
          contribution_id: contribution.id,
          media_type: item.type,
          storage_path: item.path,
          caption: item.file.name,
        });
        if (mediaError) { mediaWarning = ` Contribution saved, but ${item.file.name} could not be attached.`; }
      }
    }
    setStatus(`Thank you. Your contribution is now awaiting review.${mediaWarning}`);

    setTitle(""); setContent(""); setLocality(""); setFiles([]);
    setBusy(false);
  }

  const selected = types.find(([value]) => value === type) ?? types[0];

  return <main id="main" className="page py-7 lg:py-12">
    <div className="mx-auto max-w-5xl">
      <header className="max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Community contribution</p><h1 className="mt-2 text-4xl font-black tracking-tight text-ink sm:text-5xl">Help keep knowledge alive.</h1><p className="mt-3 text-base leading-7 text-muted">Tipri is not only a library. It grows when people document what they know, remember, observe, translate, photograph, record, and share.</p></header>
      <div className="mt-8 grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-start">
        <aside className="space-y-2">
          {types.map(([value, label, description]) => <button key={value} type="button" onClick={() => setType(value)} className={`w-full rounded-3xl border p-4 text-left transition ${type === value ? "border-brand bg-brand/10 shadow-sm" : "border-line bg-surface hover:bg-ink/5"}`}><span className="font-bold text-ink">{label}</span><p className="mt-1 text-xs leading-5 text-muted">{description}</p></button>)}
        </aside>
        <section className="card p-5 sm:p-7">
          <div className="flex items-start gap-3"><div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand"><FaBookOpen /></div><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{selected[1]}</p><h2 className="mt-1 text-2xl font-bold text-ink">Tell us what you know</h2></div></div>
          <label className="field-label mt-6 block" htmlFor="title">Title <span className="font-normal text-muted">(optional)</span></label><input id="title" value={title} onChange={e => setTitle(e.target.value)} className="field mt-2" placeholder="A useful name for your contribution" />
          <label className="field-label mt-5 block" htmlFor="locality">Place or community <span className="font-normal text-muted">(optional)</span></label><input id="locality" value={locality} onChange={e => setLocality(e.target.value)} className="field mt-2" placeholder="Village, district, community, or field site" />
          <VoiceContribution onTranscript={(text) => setContent((old) => `${old}${old ? " " : ""}${text}`)} onAudio={(file) => setFiles((old) => [...old, file])} />
          <label className="field-label mt-5 block" htmlFor="content">Your contribution</label><textarea id="content" value={content} onChange={e => setContent(e.target.value)} className="field mt-2 min-h-48" placeholder="Describe what you know. Mention who shared it, how you know it, when/where it is used, and anything that could help us verify it." />
          <div className="mt-3 flex flex-wrap gap-2"><label className="btn-outline cursor-pointer"><FaCamera /> Add photos / media<input type="file" accept="image/*,audio/*,video/*" multiple className="sr-only" onChange={e => setFiles(old => [...old, ...Array.from(e.target.files ?? [])])} /></label></div>
          {files.length > 0 && <div className="mt-3 rounded-2xl bg-ink/5 p-3 text-xs font-semibold text-muted">{files.length} file{files.length === 1 ? "" : "s"} ready: {files.map(f => f.name).join(", ")}</div>}
          <div className="mt-5 rounded-2xl border border-line bg-surface p-4"><div className="flex gap-3"><FaQuoteLeft className="mt-1 shrink-0 text-brand" /><p className="text-sm leading-6 text-muted">If this came from another person or community, tell us who shared it and whether they are comfortable with it being documented. Tipri credits knowledge holders and reviews contributions before publishing.</p></div></div>
          <button disabled={busy || !content.trim()} onClick={submit} className="btn-brand mt-5 w-full sm:w-auto"><FaPaperPlane />{busy ? "Submitting…" : "Submit for review"}</button>{status && <p className="mt-4 text-sm font-semibold text-brand" role="status">{status}</p>}
        </section>
      </div>
    </div>
  </main>;
}
