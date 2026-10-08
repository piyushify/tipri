# Tipri authentication setup

## 1. Vercel: stop the Vercel login page

If visitors see a Vercel login/authentication screen before they see Tipri, this is Vercel Deployment Protection, not Supabase.

In the Vercel project dashboard:

1. Open **Settings → Deployment Protection**.
2. For the **Production** deployment, disable protection that requires Vercel authentication for visitors.
3. Keep preview protection enabled if you want private preview deployments.
4. Redeploy the production deployment.

Tipri's own `/signin` and `/signup` pages should then be the only application-level login screens.

## 2. Vercel environment variables

Set these for Production (and Preview if you want preview auth):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=https://YOUR_PRODUCTION_DOMAIN
```

Do not put AI secrets in `NEXT_PUBLIC_*` variables.

## 3. Supabase URL configuration

Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL:** `https://YOUR_PRODUCTION_DOMAIN`
- Add Redirect URLs:
  - `https://YOUR_PRODUCTION_DOMAIN/auth/callback`
  - `http://localhost:3000/auth/callback`
  - If using Vercel previews, add the appropriate preview wildcard, for example:
    `https://*-YOUR_TEAM_OR_ACCOUNT_SLUG.vercel.app/**`

The redirect URL used by Tipri must be in this allow list.

## 4. Enable Google OAuth in Supabase

Supabase Dashboard → **Authentication → Providers → Google**.

1. Enable **Google**.
2. Supabase will show the OAuth callback URL for your project. Copy that exact URL.
3. Open Google Cloud Console → your project → **Google Auth Platform / Clients**.
4. Create/configure a **Web application** OAuth client.
5. Under **Authorized redirect URIs**, paste the exact Supabase callback URL shown by Supabase. It normally looks like:

```text
https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
```

6. Copy the Google **Client ID** and **Client Secret** into Supabase's Google provider configuration.
7. Save the provider.

Important: the Google redirect URI is the **Supabase Auth callback**, not `/auth/callback` on your Vercel site. Supabase then redirects to Tipri's `/auth/callback`.

## 5. Test the complete flow

Open:

```text
https://YOUR_PRODUCTION_DOMAIN/signin
```

Click **Continue with Google**.

Expected flow:

```text
Tipri /signin
  → Supabase Auth
  → Google
  → Supabase /auth/v1/callback
  → Tipri /auth/callback
  → Tipri /profile
```

You should never see a Vercel login page in this flow.
