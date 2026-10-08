import Link from "next/link";
import { FaArrowRight, FaBookOpen, FaCamera, FaLeaf, FaMicrophone, FaSeedling, FaTree, FaUserPlus } from "react-icons/fa6";
import Map from "@/components/LazyMap";
import KnowledgeExplorer from "@/components/KnowledgeExplorer";
import { getKnowledgeEntries } from "@/lib/knowledge";

export const revalidate = 300;

export default async function Home() {
  const entries = await getKnowledgeEntries("", 6);
  return (
    <main id="main" className="tipri-page">
      <section className="tipri-home-hero tipri-hero">
        <span className="tipri-home-eyebrow"><FaLeaf /> Meghalaya's living knowledge</span>
        <h1>Ancient wisdom.<br />New intelligence.</h1>
        <p>Discover, learn and help preserve indigenous medicinal, agricultural, environmental and cultural knowledge from Meghalaya.</p>
        <div className="tipri-home-actions tipri-hero-buttons">
          <Link href="/tipri" className="btn-brand"><FaBookOpen /> Ask TIPRI</Link>
          <Link href="/scan" className="btn-outline"><FaCamera /> Scan & Learn</Link>
          <Link href="/explore" className="btn-ghost-light"><FaArrowRight /> Explore knowledge</Link>
        </div>
        <div className="tipri-home-statbar" aria-label="Tipri principles">
          <div className="tipri-home-stat"><strong>Discover</strong><span>Explore living knowledge</span></div>
          <div className="tipri-home-stat"><strong>Verify</strong><span>Respect evidence & context</span></div>
          <div className="tipri-home-stat"><strong>Preserve</strong><span>Keep community voices alive</span></div>
        </div>
      </section>

      <section className="tipri-section">
        <div className="tipri-section-header"><div><span className="editorial-kicker">Explore</span><h2>Knowledge by category</h2></div><Link href="/explore">View all <FaArrowRight className="inline" /></Link></div>
        <div className="tipri-quick-grid">
          <Link href="/explore?q=medicinal" className="tipri-quick-card tipri-home-category"><div><div className="tipri-quick-icon"><FaLeaf /></div><h3>Medicinal Plants</h3></div><p>Traditional plant knowledge, uses, names and safety context.</p></Link>
          <Link href="/explore?q=farming" className="tipri-quick-card tipri-home-category"><div><div className="tipri-quick-icon"><FaSeedling /></div><h3>Indigenous Farming</h3></div><p>Crops, cultivation practices and agricultural wisdom.</p></Link>
          <Link href="/explore?q=elder" className="tipri-quick-card tipri-home-category"><div><div className="tipri-quick-icon"><FaMicrophone /></div><h3>Voices of Elders</h3></div><p>Stories, oral histories and knowledge passed through generations.</p></Link>
          <Link href="/explore?q=nature" className="tipri-quick-card tipri-home-category"><div><div className="tipri-quick-icon"><FaTree /></div><h3>Nature & Environment</h3></div><p>Local ecological knowledge and relationships with nature.</p></Link>
        </div>
      </section>

      <section className="tipri-section">
        <div className="tipri-section-header"><div><span className="editorial-kicker">Knowledge archive</span><h2>Featured knowledge</h2></div><Link href="/explore">Explore <FaArrowRight className="inline" /></Link></div>
        <KnowledgeExplorer search="" entries={entries} compact />
      </section>

      <section className="tipri-section">
        <div className="tipri-section-header"><div><span className="editorial-kicker">Learn differently</span><h2>Discover TIPRI</h2></div></div>
        <div className="tipri-feature-grid">
          <Link href="/scan" className="tipri-feature-card scan"><FaCamera className="size-7" /><h3>Scan & Learn</h3><p>Use AI-assisted identification to connect what you see with documented knowledge.</p></Link>
          <Link href="/tipri" className="tipri-feature-card elder"><FaBookOpen className="size-7" /><h3>Ask TIPRI AI</h3><p>Ask questions and get grounded answers from Tipri's knowledge archive.</p></Link>
        </div>
      </section>

      <section className="tipri-section">
        <div className="tipri-section-header"><div><span className="editorial-kicker">Explore in place</span><h2>Knowledge map</h2></div><Link href="/navigation">Open navigation <FaArrowRight className="inline" /></Link></div>
        <div className="tipri-map"><div className="tipri-map-title">Documented knowledge locations</div><Map /></div>
      </section>

      <section className="info-banner">
        <div><span className="editorial-kicker">Community</span><h3><FaLeaf className="mr-1 inline text-brand" /> Be a Knowledge Keeper</h3><p>Your community may hold knowledge that deserves to be preserved. Share a plant, farming practice, story or traditional technique for review.</p></div>
        <div className="tipri-home-actions"><Link href="/contribute" className="btn-brand"><FaUserPlus /> Contribute knowledge</Link><Link href="/signup" className="btn-outline">Join TIPRI</Link></div>
      </section>
    </main>
  );
}
