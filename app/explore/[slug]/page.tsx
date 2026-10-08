import Link from "next/link";
import { notFound } from "next/navigation";
import { getKnowledgeEntry, getKnowledgeRelated } from "@/lib/knowledge";
import SaveKnowledgeButton from "@/components/SaveKnowledgeButton";
import ContributionForm from "@/components/ContributionForm";

export const revalidate = 300;

export default async function KnowledgeDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = await getKnowledgeEntry(slug);
  if (!entry) notFound();
  const { names, locations, sources, media, holders, verifications } = await getKnowledgeRelated(entry.id);
  return <main id="main" className="page max-w-4xl py-6 lg:py-10">
    <Link href="/explore" className="text-sm font-semibold text-muted hover:text-ink">← Knowledge Explorer</Link>
    <article className="mt-4">
      <div className="flex flex-wrap items-center gap-2"><span className="chip text-brand">{entry.category?.name ?? entry.knowledge_type}</span><span className="chip">{entry.evidence_status.replaceAll("_", " ")}</span></div>
      <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">{entry.title}</h1>
      {entry.summary && <p className="mt-3 text-lg leading-8 text-muted">{entry.summary}</p>}
      <div className="mt-5 flex flex-wrap gap-2"><SaveKnowledgeButton entryId={entry.id} /><Link href="/tipri" className="btn-outline">Ask Tipri AI about this</Link></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Knowledge record</h2><p className="mt-3 whitespace-pre-wrap leading-7 text-muted">{entry.body}</p></section>
          {entry.cultural_context && <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Cultural context</h2><p className="mt-2 leading-7 text-muted">{entry.cultural_context}</p></section>}
          {entry.traditional_use && <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Traditional use / practice</h2><p className="mt-2 leading-7 text-muted">{entry.traditional_use}</p></section>}
          {entry.preparation && <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Documentation notes</h2><p className="mt-2 leading-7 text-muted">{entry.preparation}</p></section>}
          {entry.safety_notes && <section className="card border-brand/30 bg-brand/5 p-5 sm:p-6"><h2 className="text-xl font-bold">Safety & uncertainty</h2><p className="mt-2 leading-7 text-muted">{entry.safety_notes}</p></section>}
          {sources?.length ? <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Sources & provenance</h2><ul className="mt-4 space-y-3">{sources.map((item: any, i: number) => <li key={i}><p className="font-semibold">{item.source?.title}</p><p className="text-xs text-muted">{item.source?.source_type} · {item.source?.author ?? "Source"}</p>{item.source?.url && <a className="link text-xs" href={item.source.url} target="_blank" rel="noreferrer">Open source</a>}</li>)}</ul></section> : null}
          {holders?.length ? <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Knowledge keepers</h2><div className="mt-4 space-y-3">{holders.map((item: any, i: number) => item.holder?.public_profile && item.holder?.consent_status === "granted" ? <div key={i} className="rounded-2xl bg-ink/5 p-4"><p className="font-semibold">{item.holder.display_name}</p><p className="text-xs text-muted">{item.holder.role ?? "Knowledge holder"} · {item.holder.community ?? item.holder.locality ?? "Meghalaya"}</p></div> : null)}</div></section> : null}
          {media?.length ? <section className="card p-5 sm:p-6"><h2 className="text-xl font-bold">Media</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{media.map((item: any) => item.media_type === "image" ? <figure key={item.id} className="overflow-hidden rounded-2xl border border-line"><img src={item.url} alt={item.alt_text ?? item.caption ?? entry.title} className="aspect-[4/3] w-full object-cover"/>{item.caption && <figcaption className="p-3 text-xs text-muted">{item.caption}</figcaption>}</figure> : <div key={item.id} className="rounded-2xl border border-line p-4 text-sm">{item.media_type} · {item.caption ?? "Tipri media"}</div>)}</div></section> : null}
          {verifications?.length ? <section className="card border-brand/20 bg-brand/5 p-5 sm:p-6"><h2 className="text-xl font-bold">Verification trail</h2><div className="mt-4 space-y-3">{verifications.map((item: any, i: number) => <div key={i} className="flex gap-3"><span className="mt-1 size-2 shrink-0 rounded-full bg-brand"/><div><p className="font-semibold">{item.verification_type} · {item.outcome}</p>{item.note && <p className="mt-1 text-sm leading-6 text-muted">{item.note}</p>}</div></div>)}</div></section> : null}
          <ContributionForm entryId={entry.id} entryTitle={entry.title} />
        </div>
        <aside className="space-y-4">
          <section className="card p-5"><h2 className="font-bold">Local names</h2>{names?.length ? <ul className="mt-3 space-y-2">{names.map((n) => <li key={`${n.name}-${n.language}`}><strong>{n.name}</strong><span className="ml-2 text-xs text-muted">{n.language} · {n.name_type}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted">No names documented yet.</p>}</section>
          <section className="card p-5"><h2 className="font-bold">Knowledge locations</h2>{locations?.length ? <ul className="mt-3 space-y-3">{locations.map((item: any, i: number) => <li key={i}><p className="font-semibold">{item.location?.name}</p><p className="text-xs text-muted">{item.location?.locality ?? item.location?.district ?? "Meghalaya"} · {item.location_role}</p></li>)}</ul> : <p className="mt-2 text-sm text-muted">No public location attached.</p>}</section>
          <section className="card p-5"><h2 className="font-bold">Sources</h2>{sources?.length ? <ul className="mt-3 space-y-3">{sources.map((item: any, i: number) => <li key={i}><p className="font-semibold">{item.source?.title}</p><p className="text-xs text-muted">{item.source?.source_type} · {item.source_role}</p>{item.source?.url && <a className="link text-xs" href={item.source.url} target="_blank" rel="noreferrer">Open source</a>}</li>)}</ul> : <p className="mt-2 text-sm text-muted">Source citation is still being developed.</p>}</section>
        </aside>
      </div>
    </article>
  </main>;
}
