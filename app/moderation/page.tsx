import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { FaBookOpen, FaFlag, FaGear, FaShieldHalved } from "react-icons/fa6";
import ModerationQueue from "@/components/ModerationQueue";

export const metadata = { title: "Moderation · Tipri" };
export const dynamic = "force-dynamic";

export default async function ModerationPage() {
  const supabase = createClient(await cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/signin?next=/moderation");

  const { data: profile } = await supabase.from("profiles").select("display_name,role").eq("id", user.id).maybeSingle();
  if (!profile || !["reviewer","moderator","admin"].includes(profile.role)) {
    return (
      <main id="main" className="page py-10 lg:py-16">
        <section className="card mx-auto max-w-2xl p-7 text-center sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Editorial access</p>
          <h1 className="mt-2 text-3xl font-bold">This area is for reviewers.</h1>
          <p className="mx-auto mt-3 max-w-lg leading-7 text-muted">Contributions are reviewed before they become part of Tipri's public knowledge. If you are a designated reviewer or moderator, ask an administrator to update your role.</p>
        </section>
      </main>
    );
  }

  return <>
    <ModerationQueue role={profile.role} reviewerName={profile.display_name ?? user.email ?? "Reviewer"} />
    <section className="page max-w-4xl pb-12">
      <div className="profile-hub">
        <Link href="/moderation/knowledge" className="profile-link-card"><span className="profile-link-icon"><FaBookOpen/></span><span className="profile-link-copy"><strong>Knowledge records</strong><span>Inspect the archive and published knowledge.</span></span></Link>
        <Link href="/moderation/verifications" className="profile-link-card"><span className="profile-link-icon"><FaShieldHalved/></span><span className="profile-link-copy"><strong>Evidence & verification</strong><span>Review provenance and verification status.</span></span></Link>
        {['moderator','admin'].includes(profile.role) && <Link href="/moderation/reports" className="profile-link-card"><span className="profile-link-icon"><FaFlag/></span><span className="profile-link-copy"><strong>Reports & policy</strong><span>Handle community reports and sensitive policy cases.</span></span></Link>}
        {['moderator','admin'].includes(profile.role) && <Link href="/moderation/settings" className="profile-link-card"><span className="profile-link-icon"><FaGear/></span><span className="profile-link-copy"><strong>Moderator settings</strong><span>Manage editorial operating rules and access.</span></span></Link>}
      </div>
    </section>
  </>;
}
