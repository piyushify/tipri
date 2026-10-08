# Tipri AI — database reset + production schema

The new database is designed around the full product lifecycle:

`discover → preserve → contribute → review → verify → publish → connect → ask AI`

## Supabase setup

1. Open Supabase SQL Editor.
2. Run `supabase/01_reset_tipri.sql`.
3. Run `supabase/02_create_tipri.sql`.
4. Do not run the reset again after the new database is populated.
5. Existing `auth.users` are preserved and receive a new `profiles` row automatically.

### Roles

New users start as `explorer`.

Editorial roles:
- `reviewer`
- `moderator`
- `admin`

To promote a known user, an existing admin can run:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

For a reviewer:

```sql
update public.profiles
set role = 'reviewer'
where id = 'YOUR_AUTH_USER_UUID';
```

The production app exposes `/moderation` only as an editorial workspace; RLS remains the actual security boundary.

## Contribution media

Contribution uploads are intentionally stored in `knowledge_contribution_media`, not `media_urls` on the contribution itself.

A contribution remains separate from the public archive until review.

For `new_entry`, the moderator UI can accept and publish the submission as a new `knowledge_entries` record. Other contribution types remain editorial records so they can later be applied as revisions, translations, sources, or media.

## AI

Tipri AI retrieves published public knowledge plus:
- local names
- provenance/source records
- verification records
- cultural/traditional context
- safety notes

The AI response is not itself treated as knowledge.
