import { updateSession } from "@/utils/supabase/middleware";
import { type NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  // One Supabase auth round trip per request (it also refreshes the session cookie).
  const { response, user } = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // Tipri is public-first: exploration, maps, knowledge entries,
  // navigation and the AI assistant must work without an account.
  // Authentication is required only by pages/actions that actually need a
  // user identity (profile, contributions/reviews, saved knowledge, moderation).
  // Keep the auth callback public so Supabase can exchange the OAuth code
  // before the user has a session cookie.
  const isAuthPage =
    pathname === "/signin" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";
  const isAuthCallback = pathname === "/auth/callback";

  // Profile is intentionally public. It becomes an account hub when signed in,
  // and an explanation/action page when signed out. Individual actions handle auth.

  // Logged-in users do not need to see the auth screens.
  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  // Never intercept the OAuth callback before exchangeCodeForSession().
  if (isAuthCallback) return response;

  return response;
}

export const config = {
  matcher: [
    "/profile/:path*",
    "/signin",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/auth/callback",
  ],
};
