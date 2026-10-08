"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { FaBookmark } from "react-icons/fa6";
export default function SaveKnowledgeButton({ entryId }: { entryId: string }) {
  const [saved, setSaved] = useState(false); const [busy, setBusy] = useState(false); const router = useRouter();
  useEffect(() => { void (async () => { const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return; const {data}=await supabase.from("saved_knowledge").select("id").eq("user_id",user.id).eq("entry_id",entryId).maybeSingle(); setSaved(Boolean(data)); })(); }, [entryId]);
  async function toggle(){ if(busy)return; setBusy(true); const supabase=createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user){router.push(`/signin?next=${encodeURIComponent(`/explore/${entryId}`)}`);setBusy(false);return;} if(saved){await supabase.from("saved_knowledge").delete().eq("user_id",user.id).eq("entry_id",entryId);setSaved(false);}else{await supabase.from("saved_knowledge").insert({user_id:user.id,entry_id:entryId});setSaved(true);} setBusy(false); }
  return <button onClick={toggle} disabled={busy} className={`btn ${saved ? "bg-brand text-surface" : "btn-outline"}`}><FaBookmark />{saved ? "Saved" : "Save knowledge"}</button>;
}
