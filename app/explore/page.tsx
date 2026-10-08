import Link from "next/link";
import KnowledgeExplorer from "@/components/KnowledgeExplorer";
import { getKnowledgeEntries } from "@/lib/knowledge";

export const revalidate = 60;
export const metadata = { title: "Explore Knowledge" };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const entries = await getKnowledgeEntries(q, 100);

  return (
    <main id="main" className="page editorial-page py-8 lg:py-12">
      <header className="editorial-page-intro">
        <div>
          <p className="editorial-kicker">Tipri knowledge library</p>
          <h1>Explore.</h1>
          <p>
            A growing archive of plants, crops, food traditions, language,
            culture, places and research connections documented through Tipri.
          </p>
        </div>
        <Link href="/tipri" className="btn-ochre">Ask Tipri AI</Link>
      </header>

      <form action="/explore" method="get" className="editorial-search">
        <FaSearchInline />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search names, plants, crops, traditions, stories…"
          aria-label="Search Tipri knowledge"
        />
        <button>Search</button>
      </form>

      <KnowledgeExplorer search={q} entries={entries} fullLibrary />
    </main>
  );
}

function FaSearchInline() {
  return <span aria-hidden className="text-muted">⌕</span>;
}
