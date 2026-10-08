"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { FaCheck, FaChevronRight, FaClock, FaFileCircleCheck, FaRotateLeft, FaXmark } from "react-icons/fa6";

type Contribution = {
  id: string; entry_id: string | null; contributor_id: string; contribution_type: string;
  title: string | null; content: string; locality: string | null; status: string;
  review_notes: string | null; created_at: string;
  contribution_media?: Array<{ id: string; media_type: string; storage_path: string; caption: string | null }>;
};

const categories = [
  ["culture","Culture & Oral Knowledge"],["plants","Plants & Traditional Medicine"],["agriculture","Crops & Agriculture"],
  ["food","Food & Preservation"],["science","Research & Validation"],["places","Knowledge Places"],
  ["language","Language & Names"],["environment","Nature & Environment"],
];

export default function ModerationQueue({ role, reviewerName }: { role: string; reviewerName: string }) {
  const [items,setItems]=useState<Contribution[]>([]);
  const [selected,setSelected]=useState<Contribution|null>(null);
  const [category,setCategory]=useState("culture");
  const [notes,setNotes]=useState("");
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const supabase=createClient();

  async function load() {
    const {data,error}=await supabase.from("knowledge_contributions")
      .select("id,entry_id,contributor_id,contribution_type,title,content,locality,status,review_notes,created_at,contribution_media(id,media_type,storage_path,caption)")
      .in("status",["pending","under_review","needs_revision"]).order("created_at",{ascending:false});
    if(error) setStatus(error.message); else setItems((data ?? []) as Contribution[]);
  }
  useEffect(()=>{load()},[]);

  async function review(action:"accepted"|"rejected"|"needs_revision") {
    if(!selected || busy) return;
    setBusy(true); setStatus("");
    const {error}=await supabase.from("knowledge_contributions").update({
      status:action, reviewer_id:(await supabase.auth.getUser()).data.user?.id,
      review_notes:notes.trim()||null, reviewed_at:new Date().toISOString()
    }).eq("id",selected.id);
    if(error){setStatus(error.message);setBusy(false);return;}

    if(action==="accepted" && selected.contribution_type==="new_entry") {
      const slugBase=(selected.title||"tipri-knowledge").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"tipri-knowledge";
      const slug=`${slugBase}-${selected.id.slice(0,8)}`;
      const {data:cat}=await supabase.from("knowledge_categories").select("id").eq("slug",category).single();
      if(cat){
        const {data:entry,error:entryError}=await supabase.from("knowledge_entries").insert({
          slug,title:selected.title||"Untitled knowledge",summary:selected.content.slice(0,240),
          body:selected.content,category_id:cat.id,knowledge_type:"other",
          status:"published",visibility:"public",evidence_status:"community_documented",
          created_by:selected.contributor_id,updated_by:(await supabase.auth.getUser()).data.user?.id
        }).select("id").single();
        if(entryError){setStatus(`Contribution accepted, but the knowledge record could not be created: ${entryError.message}`);}
        else {
          await supabase.from("knowledge_contributions").update({entry_id:entry.id}).eq("id",selected.id);
          setStatus("Accepted and published as a new knowledge record.");
        }
      }
    } else {
      setStatus(action==="accepted"?"Contribution accepted and recorded.":"Review status updated.");
    }
    setBusy(false); setSelected(null); setNotes(""); await load();
  }

  return <main id="main" className="page py-7 lg:py-12">
    <header className="max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Editorial workspace</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-4xl font-black tracking-tight sm:text-5xl">Review knowledge.</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Every contribution stays separate until a reviewer checks its context, provenance, consent and evidence.</p></div>
        <span className="chip text-brand">{role} · {reviewerName}</span>
      </div>
    </header>

    <div className="mt-8 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line p-4"><div className="flex items-center gap-2 font-bold"><FaClock className="text-brand"/> Review queue</div><span className="text-xs font-bold text-muted">{items.length} open</span></div>
        <div className="divide-y divide-line">
          {items.length===0 && <div className="p-8 text-center text-sm text-muted">The review queue is clear.</div>}
          {items.map(item=><button key={item.id} onClick={()=>setSelected(item)} className={`w-full p-4 text-left transition hover:bg-ink/5 ${selected?.id===item.id?"bg-brand/5":""}`}>
            <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-wider text-brand">{item.contribution_type.replaceAll("_"," ")}</p><h2 className="mt-1 font-bold text-ink">{item.title||"Untitled contribution"}</h2></div><FaChevronRight className="mt-1 size-3 shrink-0 text-muted"/></div>
            <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{item.content}</p>
            <p className="mt-2 text-[11px] text-muted">{item.locality||"No locality"} · {new Date(item.created_at).toLocaleDateString()}</p>
          </button>)}
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        {!selected ? <div className="grid min-h-80 place-items-center text-center"><div><FaFileCircleCheck className="mx-auto size-10 text-brand/40"/><h2 className="mt-4 text-xl font-bold">Select a contribution</h2><p className="mt-2 max-w-sm text-sm leading-6 text-muted">Review what was shared before deciding whether it should become part of the public archive.</p></div></div> :
        <div>
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{selected.contribution_type.replaceAll("_"," ")}</p><h2 className="mt-1 text-2xl font-bold">{selected.title||"Untitled contribution"}</h2></div><button onClick={()=>setSelected(null)} className="text-muted" aria-label="Close"><FaXmark/></button></div>
          <div className="mt-5 rounded-2xl bg-ink/5 p-4"><p className="whitespace-pre-wrap text-sm leading-7">{selected.content}</p></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-line p-4"><p className="text-xs font-bold text-muted">Locality</p><p className="mt-1 font-semibold">{selected.locality||"Not provided"}</p></div><div className="rounded-2xl border border-line p-4"><p className="text-xs font-bold text-muted">Submitted</p><p className="mt-1 font-semibold">{new Date(selected.created_at).toLocaleString()}</p></div></div>
          {selected.contribution_type==="new_entry" && <label className="label mt-5 block">Publish under category<select className="field mt-2" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>}
          <label className="label mt-5 block">Reviewer notes<textarea className="field mt-2 min-h-28" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Explain what you verified, what needs revision, or why it was rejected."/></label>
          <div className="mt-5 flex flex-wrap gap-2">
            <button disabled={busy} onClick={()=>review("accepted")} className="btn-brand"><FaCheck/> Accept{selected.contribution_type==="new_entry"?" & publish":""}</button>
            <button disabled={busy} onClick={()=>review("needs_revision")} className="btn-outline"><FaRotateLeft/> Request revision</button>
            <button disabled={busy} onClick={()=>review("rejected")} className="btn-outline text-red-700"><FaXmark/> Reject</button>
          </div>
          {status&&<p className="mt-4 text-sm font-semibold text-brand" role="status">{status}</p>}
        </div>}
      </section>
    </div>
  </main>;
}
