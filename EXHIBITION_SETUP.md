# SafeBites — Exhibition Setup

## 1. Install dependencies

```bash
npm install
```

## 2. Keep your existing `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

## 3. Run the database upgrade — REQUIRED

Open **Supabase → SQL Editor**, paste the contents of:

`supabase/migrations/20261004_safebites_exhibition.sql`

and run it once.

This enables:

- 1–7 ratings
- hygiene observations
- review photos
- approved/pending/rejected review status
- review photo storage

## 4. Google login — optional

Supabase → Authentication → Providers → Google → enable it.

Add your deployed URL's callback:

`https://YOUR-DOMAIN/auth/callback`

The app already contains the callback route.

## 5. Start

```bash
npm run dev
```

For the exhibition, test these flows once:

1. Sign up / sign in
2. Allow location
3. Open nearby map
4. Open a curated SafeBites place
5. Submit a 7-point review
6. Check the hygiene breakdown
7. Upload a small photo
8. Navigate to a place
9. Open Safee and ask a question
10. Test the app once with network briefly disabled to verify the cached shell

## Important

The nearby map uses OpenStreetMap/Overpass for discovery, OpenFreeMap for tiles, OSRM for routes, and Supabase for SafeBites reviews/data. Network-dependent discovery and routing naturally require connectivity.

## OSM-linked reviews (current architecture)

SafeBites does not need to pre-seed every OpenStreetMap place into `public.places`.
The nearby API receives the real OSM element identity (`type` + `id`) and builds an `osmKey` such as `node:123456789`.

Run the migration:

```sql
-- supabase/migrations/20261004_reviews_link_to_osm.sql
```

After it is applied, a review for an OSM-only place stores:

- `osm_type` — `node`, `way`, or `relation`
- `osm_id` — the real OSM numeric ID
- `osm_key` — stable identity such as `node:123456789`
- `place_name` — name at review time
- `place_lat` / `place_long` — coordinates at review time
- rating, cleanliness, hygiene observations, text and optional photo

`place_id` is nullable so an OSM place does not have to exist in `public.places` first.
The unique index prevents the same authenticated user from reviewing the same OSM object twice.

The old placeholder rows are removed by `20261004_remove_placeholder_places.sql`.
The old OSM sync script is no longer needed and has been removed.

## Account-synced Saved Places

Run `supabase/migrations/20261004_saved_places.sql` once in the Supabase SQL Editor.

Saved Places are stored in `public.saved_places` and protected by Row Level Security, so each signed-in user sees only their own places. The browser cache is only used for fast UI updates; Supabase remains the source of truth and the same account can access saved places across devices.
