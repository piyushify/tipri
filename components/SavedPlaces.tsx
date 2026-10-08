"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaBookmark, FaXmark } from "react-icons/fa6";
import { createClient } from "@/utils/supabase/client";

type Saved={id:string;entry_id:string;entry?:{slug:string;title:string;summary:string|null;knowledge_type:string}|null};
export default function SavedPlaces(){const [open,setOpen]=useState(false),[items,setItems]=useState<Saved[]>([]),[loading,setLoading]=useState(true);
 useEffect(()=>{const load=async()=>{const s=createClient();const {data:{user}}=await s.auth.getUser();if(!user){setItems([]);setLoading(false);return;}const {data}=await s.from("saved_knowledge").select("id,entry_id,entry:knowledge_entries(slug,title,summary,knowledge_type)").eq("user_id",user.id).order("created_at",{ascending:false});setItems((data??[]) as unknown as Saved[]);setLoading(false)};const openDrawer=()=>{setOpen(true);void load()};void load();window.addEventListener("tipri:open-saved",openDrawer);return()=>window.removeEventListener("tipri:open-saved",openDrawer)},[]);
 async function remove(id:string){const s=createClient();await s.from("saved_knowledge").delete().eq("id",id);setItems(v=>v.filter(x=>x.id!==id));}
 return (
  <div aria-hidden={!open} className={`fixed inset-0 tipri-sheet-layer transition-opacity duration-200 ${open ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"}`}>
    <button aria-label="Close saved knowledge" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" />
    <aside role="dialog" aria-modal="true" className={`absolute bottom-0 left-0 right-0 max-h-[82dvh] overflow-hidden rounded-t-[1.5rem] bg-surface shadow-2xl transition-transform duration-300 lg:bottom-6 lg:left-auto lg:right-6 lg:w-[28rem] lg:rounded-[1.5rem] ${open ? "translate-y-0" : "translate-y-[calc(100%+2rem)] lg:translate-y-[calc(120%+2rem)]"}`}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-muted">Your collection</p><h2 className="text-xl font-bold">Saved Knowledge <span className="text-brand">{items.length}</span></h2></div>
        <button onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full bg-ink/5"><FaXmark /></button>
      </div>
      <div className="no-scrollbar max-h-[calc(82dvh-5rem)] overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {loading ? <p className="p-8 text-center text-muted">Loading…</p> : items.length === 0 ? (
          <div className="rounded-[1rem] border border-dashed border-line p-8 text-center"><FaBookmark className="mx-auto size-7 text-brand"/><h3 className="mt-3 font-bold">Nothing saved yet</h3><p className="mt-1 text-sm text-muted">Save knowledge entries to build your personal collection.</p><Link href="/explore" onClick={() => setOpen(false)} className="btn-brand mt-4 inline-flex">Explore knowledge</Link></div>
        ) : (
          <div className="space-y-3">{items.map(item => <div key={item.id} className="flex gap-3 border-b border-line p-4 last:border-0"><div className="grid size-11 shrink-0 place-items-center border border-line text-brand"><FaBookmark/></div><div className="min-w-0 flex-1"><Link href={`/explore/${item.entry?.slug ?? item.entry_id}`} onClick={() => setOpen(false)} className="font-bold hover:text-brand">{item.entry?.title ?? "Knowledge entry"}</Link><p className="mt-1 line-clamp-2 text-xs text-muted">{item.entry?.summary ?? item.entry?.knowledge_type}</p></div><button onClick={() => void remove(item.id)} aria-label="Remove saved knowledge" className="self-start p-2 text-brand hover:bg-brand/10"><FaBookmark/></button></div>)}</div>
        )}
      </div>
    </aside>
  </div>
 );
}
