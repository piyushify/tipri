"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useVoiceInput } from "@/lib/useVoiceInput";
import { FaMicrophone, FaStop } from "react-icons/fa6";

export default function ContributionForm({ entryId, entryTitle }: { entryId: string; entryTitle: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"correction" | "translation" | "field_note" | "source">("correction");
  const [content, setContent] = useState("");
  const [locality, setLocality] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const voice = useVoiceInput({ lang: "en-IN", onResult: (text) => setContent((old) => `${old}${old ? " " : ""}${text}`) });

  async function submit() {
    if (!content.trim() || busy) return;
    setBusy(true); setStatus("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push(`/signin?next=${encodeURIComponent(`/explore/${entryId}`)}`); setBusy(false); return; }

    const { error } = await supabase.from("knowledge_contributions").insert({
      entry_id: entryId,
      contributor_id: user.id,
      contribution_type: type,
      title: `${type.replace("_", " ")} for ${entryTitle}`,
      content: content.trim(),
      locality: locality.trim() || null,
    });

    setStatus(error ? `Could not submit this contribution: ${error.message}` : "Thanks. Your contribution is now awaiting review.");
    if (!error) { setContent(""); setLocality(""); setOpen(false); }
    setBusy(false);
  }

  if (!open) return <button onClick={() => setOpen(true)} className="btn-outline">Suggest an update or add context</button>;

  return (
    <section className="card border-brand/20 bg-brand/5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Help improve this record</p><h2 className="mt-1 text-xl font-bold">Add context or a correction</h2></div>
        <button onClick={() => setOpen(false)} className="text-sm font-semibold text-muted">Close</button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="label">Contribution type
          <select className="field mt-2" value={type} onChange={e => setType(e.target.value as typeof type)}>
            <option value="correction">Correction</option><option value="translation">Translation / local name</option>
            <option value="field_note">Field note</option><option value="source">Source / reference</option>
          </select>
        </label>
        <label className="label">Place / community <span className="font-normal text-muted">(optional)</span>
          <input className="field mt-2" value={locality} onChange={e => setLocality(e.target.value)} placeholder="Village, district, community…" />
        </label>
      </div>
      <textarea value={content} onChange={(e) => setContent(e.target.value)} className="field mt-4 min-h-36" placeholder="What should we add, correct, translate, or explain?" />
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={voice.toggle} className={`btn-outline ${voice.listening ? "border-brand text-brand" : ""}`}>{voice.listening ? <FaStop /> : <FaMicrophone />}{voice.listening ? "Listening…" : "Speak"}</button></div>
      {voice.error && <p className="mt-2 text-xs text-muted">{voice.error}</p>}
      <p className="mt-3 text-xs leading-5 text-muted">Tipri keeps your submission separate from the published record until a reviewer checks it.</p>
      <button disabled={busy || !content.trim()} onClick={submit} className="btn-brand mt-4">{busy ? "Submitting…" : "Send for review"}</button>
      {status && <p className="mt-3 text-sm font-semibold text-brand" role="status">{status}</p>}
    </section>
  );
}
