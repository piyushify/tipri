import { cookies } from "next/headers";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import ProfileForm from "./ProfileForm";
import { FaArrowRight, FaBookmark, FaCompass, FaGear, FaPlus, FaShieldHalved, FaUser, FaBookOpen } from "react-icons/fa6";
import LogoutButton from "@/components/LogoutButton";

export const metadata = { title: "My Tipri" };

const roles = ["explorer", "contributor", "knowledge_keeper", "researcher", "reviewer", "moderator", "admin"];

function Card({href, icon:Icon, title, text}:{href:string;icon:React.ElementType;title:string;text:string}) {
  return <Link href={href} className="profile-link-card"><span className="profile-link-icon"><Icon /></span><span className="profile-link-copy"><strong>{title}</strong><span>{text}</span></span><FaArrowRight className="size-3 text-muted" /></Link>;
}

export default async function ProfilePage() {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <main id="main" className="page max-w-3xl py-10"><section className="card p-8 text-center"><div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand"><FaUser /></div><h1 className="mt-4 text-3xl font-bold">Make your knowledge journey personal.</h1><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted">Save knowledge, contribute responsibly and manage your Tipri preferences in one place.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/signin?next=/profile" className="btn-brand">Sign in <FaArrowRight /></Link><Link href="/signup?next=/profile" className="btn-outline">Create account</Link></div></section></main>;

  const { data: profile } = await supabase.from("profiles").select("display_name,avatar_url,preferred_language,bio,role,created_at").eq("id", user.id).maybeSingle();
  const role = roles.includes(profile?.role ?? "") ? profile?.role : "explorer";
  const { count: savedCount } = await supabase.from("saved_knowledge").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  const { count: contributionCount } = await supabase.from("knowledge_contributions").select("id", { count: "exact", head: true }).eq("contributor_id", user.id);
  const { count: pendingCount } = await supabase.from("knowledge_contributions").select("id", { count: "exact", head: true }).eq("contributor_id", user.id).in("status", ["pending","under_review","needs_revision"]);
  const editorial = ["reviewer","moderator","admin"].includes(role);

  return <main id="main" className="page max-w-3xl py-6 lg:py-10">
    <section className="relative overflow-hidden rounded-[2rem] bg-brand-gradient px-6 py-8 text-center text-surface shadow-lg sm:px-9"><div className="absolute -right-12 -top-16 size-40 rounded-full bg-surface/10 blur-xl" /><div className="relative"><div className="mx-auto grid size-24 place-items-center rounded-full bg-surface text-5xl font-extrabold text-brand shadow-md">{(profile?.display_name ?? user.email ?? "T").charAt(0).toUpperCase()}</div><h1 className="mt-4 text-3xl font-bold">{profile?.display_name ?? "Tipri member"}</h1><p className="mt-1 break-all text-surface/90">{user.email}</p><span className="account-role mt-4">{role.replaceAll("_", " ")}</span></div></section>
    <div className="mt-5 grid grid-cols-3 gap-3"><div className="card p-4 text-center"><p className="text-2xl font-bold text-brand">{savedCount ?? 0}</p><p className="text-xs text-muted">Saved</p></div><div className="card p-4 text-center"><p className="text-2xl font-bold text-brand">{contributionCount ?? 0}</p><p className="text-xs text-muted">Contributions</p></div><div className="card p-4 text-center"><p className="text-2xl font-bold text-brand">{pendingCount ?? 0}</p><p className="text-xs text-muted">In review</p></div></div>

    <div className="mt-6"><p className="editorial-kicker">Your account</p><h2 className="text-2xl font-bold">Personal space</h2></div>
    <div className="profile-hub mt-3"><Card href="/profile/settings" icon={FaGear} title="Settings" text="Edit your profile, language, notifications and account preferences." /><Card href="/profile/saved" icon={FaBookmark} title="Saved knowledge" text="Your personal collection of plants, practices, stories and research." /><Card href="/profile/contributions" icon={FaPlus} title="My contributions" text="Track submitted knowledge, revisions and review decisions." /><Card href="/profile/subscriptions" icon={FaCompass} title="Knowledge subscriptions" text="Choose categories you want Tipri to keep you updated about." /></div>

    <section className="mt-6"><p className="editorial-kicker">Quick access</p><div className="profile-hub mt-3">
      <Card href="/explore" icon={FaCompass} title="Explore knowledge" text="Browse the public archive by category, type and evidence." />
      <Card href="/contribute" icon={FaPlus} title="Contribute knowledge" text="Share community knowledge for responsible review and preservation." />
      {role === "contributor" && <Card href="/profile/contributions" icon={FaPlus} title="Contributor workspace" text="Follow every submission, revision request and review decision." />}
      {role === "knowledge_keeper" && <Card href="/contribute" icon={FaBookOpen} title="Knowledge Keeper workspace" text="Preserve community knowledge with context, consent and provenance." />}
      {role === "researcher" && <Card href="/knowledge" icon={FaBookOpen} title="Research workspace" text="Explore documented records, sources and verification context." />}
      {role === "explorer" && <Card href="/profile/subscriptions" icon={FaCompass} title="Personalize your feed" text="Follow the knowledge categories that matter to you." />}
      {editorial && <Card href="/moderation" icon={FaShieldHalved} title="Editorial workspace" text="Review contributions and protect the integrity of the archive." />}
      {role === "reviewer" && <Card href="/moderation/verifications" icon={FaShieldHalved} title="Verification desk" text="Check evidence, provenance and verification records." />}
      {role === "moderator" && <Card href="/moderation/reports" icon={FaShieldHalved} title="Moderator desk" text="Handle reports, sensitive cases and policy decisions." />}
      {role === "admin" && <Card href="/moderation/settings" icon={FaGear} title="Administration" text="Manage editorial policy and role access." />}
    </div></section>

    <ProfileForm fullName={profile?.display_name ?? ""} preferredLanguage={profile?.preferred_language ?? "english"} bio={profile?.bio ?? ""} />
    <div className="mt-5"><LogoutButton /></div>
  </main>;
}
