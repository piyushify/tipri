# Tipri AI

Tipri AI is a public-first platform for discovering, documenting, and connecting Meghalaya's indigenous and traditional knowledge.

## Supabase

This project uses a **new Tipri-only schema**. It does not require the old SafeBites tables.

For a fresh Supabase project:

1. Create a Supabase project.
2. Open **SQL Editor**.
3. Run `supabase/tipri_schema.sql` once.
4. Copy `.env.example` to `.env.local` and add your Supabase URL, publishable key, and optional Groq key.
5. Start the app.

The schema contains knowledge entries, categories, tags, local names, media, sources, knowledge holders, locations, relationships, contributions, verification, saved knowledge, field observations, profiles, and optional private AI history.

## Public-first authentication

Reading and exploring Tipri does not require an account. Authentication is only used for profile data, saved knowledge, contributions, field observations, and private AI history.

## Seed dataset

The SQL file includes a small clearly labelled demonstration dataset. Research/medical claims should be replaced or expanded with exact field, community, institutional, or scientific sources before public launch.
