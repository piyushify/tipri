import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export type KnowledgeEntry = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string;
  knowledge_type: string;
  cultural_context: string | null;
  traditional_use: string | null;
  preparation: string | null;
  safety_notes: string | null;
  evidence_status: string;
  featured: boolean;
  category: { name: string; slug: string } | null;
  status?: string;
  visibility?: string;
};

function getPublicSupabase() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

const entrySelect = "id,slug,title,summary,body,knowledge_type,cultural_context,traditional_use,preparation,safety_notes,evidence_status,featured,status,visibility,category:knowledge_categories(name,slug)";

export async function getKnowledgeEntries(search = "", limit = 30) {
  const normalized = search.trim().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").slice(0, 120);
  return unstable_cache(
    async () => {
      let query = getPublicSupabase()
        .from("knowledge_entries")
        .select(entrySelect)
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(limit);

      if (normalized) {
        query = query.or(`title.ilike.%${normalized}%,summary.ilike.%${normalized}%,body.ilike.%${normalized}%`);
      }

      const { data, error } = await query;
      if (error) {
        console.error("Tipri knowledge query:", error.message);
        return [] as KnowledgeEntry[];
      }
      return (data ?? []) as unknown as KnowledgeEntry[];
    },
    ["tipri-knowledge", normalized || "__all__", String(limit)],
    { revalidate: normalized ? 60 : 300, tags: ["tipri:knowledge"] },
  )();
}

export async function getKnowledgeEntry(idOrSlug: string) {
  const key = idOrSlug.trim();
  return unstable_cache(
    async () => {
      const column = /^[0-9a-f-]{36}$/i.test(key) ? "id" : "slug";
      const { data, error } = await getPublicSupabase()
        .from("knowledge_entries")
        .select(entrySelect)
        .eq(column, key)
        .eq("status", "published")
        .maybeSingle();
      if (error) console.error("Tipri knowledge detail:", error.message);
      return (data ?? null) as unknown as KnowledgeEntry | null;
    },
    ["tipri-knowledge-entry", key],
    { revalidate: 300, tags: [`tipri:knowledge:${key}`, "tipri:knowledge"] },
  )();
}

export async function getKnowledgeContext(question: string) {
  const normalized = question.trim().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").slice(0, 300);
  if (!normalized) return [] as Array<Pick<KnowledgeEntry, "id" | "title" | "summary" | "body" | "evidence_status">>;

  return unstable_cache(
    async () => {
      // Searching each useful phrase instead of the entire sentence gives PostgREST
      // a much better chance of finding a relevant record without a huge query.
      const terms = normalized
        .toLowerCase()
        .split(/\s+/)
        .map((term) => term.replace(/[^\p{L}\p{N}-]/gu, ""))
        .filter((term) => term.length >= 3)
        .filter((term, index, all) => all.indexOf(term) === index)
        .slice(0, 6);

      if (!terms.length) return [];

      const clauses = terms.flatMap((term) => [
        `title.ilike.%${term}%`,
        `summary.ilike.%${term}%`,
        `body.ilike.%${term}%`,
      ]);

      const { data } = await getPublicSupabase()
        .from("knowledge_entries")
        .select("id,title,summary,body,evidence_status,knowledge_type,cultural_context,traditional_use,safety_notes,category:knowledge_categories(name)")
        .eq("status", "published")
        .eq("visibility", "public")
        .or(clauses.join(","))
        .limit(6);

      if (!data?.length) return [];

      const ids = data.map((item) => item.id);
      const [names, sources, verifications] = await Promise.all([
        getPublicSupabase().from("knowledge_names").select("entry_id,name,language,name_type").in("entry_id", ids),
        getPublicSupabase().from("knowledge_entry_sources").select("entry_id,source_role,source:knowledge_sources(title,source_type,author,citation)").in("entry_id", ids),
        getPublicSupabase().from("knowledge_verifications").select("entry_id,verification_type,outcome,note").in("entry_id", ids),
      ]);

      return data.map((entry) => ({
        ...entry,
        names: (names.data ?? []).filter((n) => n.entry_id === entry.id),
        sources: (sources.data ?? []).filter((s) => s.entry_id === entry.id),
        verifications: (verifications.data ?? []).filter((v) => v.entry_id === entry.id),
      }));
    },
    ["tipri-ai-context", normalized],
    { revalidate: 120, tags: ["tipri:knowledge"] },
  )();
}

export async function getKnowledgeRelated(entryId: string) {
  const key = entryId.trim();
  return unstable_cache(
    async () => {
      const client = getPublicSupabase();
      const [names, locations, sources, media, holders, verifications, relations] = await Promise.all([
        client.from("knowledge_names").select("name,language,name_type,is_primary,source_note").eq("entry_id", key).order("is_primary", { ascending: false }),
        client.from("knowledge_entry_locations").select("location_role,location:knowledge_locations(name,locality,district,latitude,longitude)").eq("entry_id", key),
        client.from("knowledge_entry_sources").select("source_role,source:knowledge_sources(title,source_type,author,publisher,url,citation)").eq("entry_id", key),
        client.from("knowledge_media").select("id,media_type,url,caption,credit,alt_text,is_primary").eq("entry_id", key).order("is_primary", { ascending: false }),
        client.from("knowledge_entry_holders").select("contribution_role,holder:knowledge_holders(display_name,role,community,locality,consent_status,public_profile)").eq("entry_id", key),
        client.from("knowledge_verifications").select("verification_type,outcome,note,verified_at,verifier_id").eq("entry_id", key).order("verified_at", { ascending: false }),
        client.from("knowledge_relations").select("relation_type,note,to_entry:knowledge_entries!knowledge_relations_to_entry_id_fkey(id,slug,title)").eq("from_entry_id", key),
      ]);
      return {
        names: names.data ?? [], locations: locations.data ?? [], sources: sources.data ?? [],
        media: media.data ?? [], holders: holders.data ?? [], verifications: verifications.data ?? [],
        relations: relations.data ?? [],
      };
    },
    ["tipri-knowledge-related", key],
    { revalidate: 300, tags: [`tipri:knowledge:${key}`, "tipri:knowledge"] },
  )();
}
