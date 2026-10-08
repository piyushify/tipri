import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getSafeNext } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = getSafeNext(url.searchParams.get("next"));
  const origin = url.origin;

  if (!code) {
    return NextResponse.redirect(new URL(`/signin?error=oauth`, origin));
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("OAuth callback error:", error.message);
    return NextResponse.redirect(new URL(`/signin?error=oauth`, origin));
  }

  // The session is written to Supabase SSR cookies by exchangeCodeForSession.
  // Use the configured public site origin in production rather than a Vercel
  // preview/deployment origin when one is supplied.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const destination = siteUrl ? `${siteUrl}${next}` : `${origin}${next}`;

  return NextResponse.redirect(destination);
}
