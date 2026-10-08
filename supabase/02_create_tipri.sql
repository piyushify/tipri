-- TIPRI AI — PRODUCTION KNOWLEDGE PLATFORM
-- Run this SECOND, after 01_reset_tipri.sql.
-- Designed for: discovery, provenance, community contribution, review,
-- verification, field work, knowledge graph, saved knowledge and grounded AI.

create extension if not exists pgcrypto;

-- =========================================================
-- ACCOUNTS / ROLES
-- =========================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  preferred_language text not null default 'english',
  bio text,
  community text,
  role text not null default 'explorer'
    check (role in ('explorer','contributor','knowledge_keeper','researcher','reviewer','moderator','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- TAXONOMY
-- =========================================================

create table public.knowledge_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  icon text,
  parent_id uuid references public.knowledge_categories(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.knowledge_tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

-- =========================================================
-- CORE KNOWLEDGE
-- =========================================================

create table public.knowledge_entries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  body text not null,
  category_id uuid not null references public.knowledge_categories(id) on delete restrict,
  knowledge_type text not null
    check (knowledge_type in (
      'plant','crop','food','practice','story','language','craft',
      'place','research_note','environment','oral_history','other'
    )),
  status text not null default 'draft'
    check (status in ('draft','pending_review','published','archived')),
  visibility text not null default 'public'
    check (visibility in ('public','community','restricted')),
  cultural_context text,
  traditional_use text,
  preparation text,
  safety_notes text,
  evidence_status text not null default 'community_documented'
    check (evidence_status in (
      'community_documented','field_documented','research_supported',
      'research_conflicted','needs_validation'
    )),
  featured boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index knowledge_entries_category_idx on public.knowledge_entries(category_id);
create index knowledge_entries_status_idx on public.knowledge_entries(status, featured desc, created_at desc);
create index knowledge_entries_type_idx on public.knowledge_entries(knowledge_type);
create index knowledge_entries_title_idx on public.knowledge_entries using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(body,'')));

create table public.knowledge_entry_tags (
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  tag_id uuid not null references public.knowledge_tags(id) on delete cascade,
  primary key (entry_id, tag_id)
);

create table public.knowledge_names (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  name text not null,
  language text not null,
  name_type text not null default 'local'
    check (name_type in ('local','scientific','english','traditional','variant','historical')),
  is_primary boolean not null default false,
  source_note text,
  created_at timestamptz not null default now()
);

create index knowledge_names_entry_idx on public.knowledge_names(entry_id);
create index knowledge_names_search_idx on public.knowledge_names(lower(name));

-- =========================================================
-- MEDIA / PROVENANCE
-- =========================================================

create table public.knowledge_media (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  media_type text not null check (media_type in ('image','audio','video','document')),
  url text not null,
  caption text,
  credit text,
  alt_text text,
  is_primary boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.knowledge_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_type text not null
    check (source_type in ('community','field_survey','book','paper','institution','government','website','interview','archive','other')),
  author text,
  publisher text,
  url text,
  citation text,
  accessed_on date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.knowledge_entry_sources (
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  source_id uuid not null references public.knowledge_sources(id) on delete cascade,
  source_role text not null default 'reference'
    check (source_role in ('knowledge_origin','reference','validation','translation')),
  primary key (entry_id, source_id)
);

-- =========================================================
-- KNOWLEDGE HOLDERS / PLACES
-- =========================================================

create table public.knowledge_holders (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  role text,
  community text,
  locality text,
  consent_status text not null default 'pending'
    check (consent_status in ('not_required','pending','granted','restricted')),
  public_profile boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create table public.knowledge_entry_holders (
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  holder_id uuid not null references public.knowledge_holders(id) on delete cascade,
  contribution_role text not null default 'knowledge_holder',
  primary key (entry_id, holder_id)
);

create table public.knowledge_locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  locality text,
  district text,
  state text not null default 'Meghalaya',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  description text,
  location_type text not null default 'field_site'
    check (location_type in ('field_site','village','market','forest','farm','institution','museum','community','other')),
  created_at timestamptz not null default now()
);

create index knowledge_locations_geo_idx on public.knowledge_locations(latitude, longitude);

create table public.knowledge_entry_locations (
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  location_id uuid not null references public.knowledge_locations(id) on delete cascade,
  location_role text not null default 'observed_at'
    check (location_role in ('observed_at','associated_with','origin','available_at')),
  primary key (entry_id, location_id)
);

-- =========================================================
-- KNOWLEDGE GRAPH
-- =========================================================

create table public.knowledge_relations (
  id uuid primary key default gen_random_uuid(),
  from_entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  to_entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  relation_type text not null
    check (relation_type in (
      'related_to','part_of','used_for','prepared_with','grows_with',
      'located_at','researched_by','similar_to','derived_from','seasonal_with'
    )),
  note text,
  unique(from_entry_id, to_entry_id, relation_type),
  check (from_entry_id <> to_entry_id)
);

-- =========================================================
-- COMMUNITY CONTRIBUTIONS
-- A contribution is a proposed change, NOT automatically public knowledge.
-- =========================================================

create table public.knowledge_contributions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid references public.knowledge_entries(id) on delete set null,
  contributor_id uuid not null references auth.users(id) on delete cascade,
  contribution_type text not null
    check (contribution_type in ('new_entry','correction','translation','field_note','story','source','media')),
  title text,
  content text not null,
  locality text,
  status text not null default 'pending'
    check (status in ('pending','under_review','accepted','rejected','needs_revision')),
  reviewer_id uuid references auth.users(id) on delete set null,
  review_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contributions_queue_idx on public.knowledge_contributions(status, created_at desc);
create index contributions_user_idx on public.knowledge_contributions(contributor_id, created_at desc);

create table public.knowledge_contribution_media (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid not null references public.knowledge_contributions(id) on delete cascade,
  media_type text not null check (media_type in ('image','audio','video','document')),
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

-- =========================================================
-- EDITORIAL HISTORY / FIELD WORK
-- =========================================================

create table public.knowledge_revisions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  contributor_id uuid references auth.users(id) on delete set null,
  contribution_id uuid references public.knowledge_contributions(id) on delete set null,
  previous_content jsonb,
  proposed_content jsonb,
  reason text,
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.knowledge_verifications (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  verifier_id uuid references auth.users(id) on delete set null,
  verification_type text not null
    check (verification_type in ('community','field','research','editorial')),
  outcome text not null
    check (outcome in ('supported','partially_supported','uncertain','contradicted')),
  note text,
  verified_at timestamptz not null default now()
);

create table public.field_observations (
  id uuid primary key default gen_random_uuid(),
  observer_id uuid not null references auth.users(id) on delete cascade,
  entry_id uuid references public.knowledge_entries(id) on delete set null,
  title text not null,
  notes text not null,
  observed_at timestamptz,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now()
);

-- =========================================================
-- SAVED / QR
-- =========================================================

create table public.saved_knowledge (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, entry_id)
);

create index saved_knowledge_user_idx on public.saved_knowledge(user_id, created_at desc);

create table public.knowledge_qr_codes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  code text not null unique,
  label text,
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- =========================================================
-- AI HISTORY + CITATIONS
-- =========================================================

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz not null default now()
);

create table public.ai_message_sources (
  message_id uuid not null references public.ai_messages(id) on delete cascade,
  entry_id uuid not null references public.knowledge_entries(id) on delete cascade,
  relevance_score double precision,
  primary key (message_id, entry_id)
);

-- =========================================================
-- HELPERS
-- =========================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create trigger knowledge_entries_updated_at before update on public.knowledge_entries
for each row execute function public.set_updated_at();

create trigger contributions_updated_at before update on public.knowledge_contributions
for each row execute function public.set_updated_at();

create trigger ai_conversations_updated_at before update on public.ai_conversations
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Recreate profiles for users who already existed before this schema reset.
insert into public.profiles(id, display_name, avatar_url)
select
  id,
  coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name'),
  raw_user_meta_data->>'avatar_url'
from auth.users
on conflict (id) do nothing;

create or replace function public.is_reviewer()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('reviewer','moderator','admin')
  );
$$;

create or replace function public.is_moderator()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('moderator','admin')
  );
$$;

-- =========================================================
-- STORAGE
-- =========================================================

insert into storage.buckets (id, name, public)
values ('contribution-media','contribution-media',false)
on conflict (id) do update set public = false;

-- =========================================================
-- RLS
-- =========================================================

alter table public.profiles enable row level security;
alter table public.knowledge_categories enable row level security;
alter table public.knowledge_tags enable row level security;
alter table public.knowledge_entries enable row level security;
alter table public.knowledge_entry_tags enable row level security;
alter table public.knowledge_names enable row level security;
alter table public.knowledge_media enable row level security;
alter table public.knowledge_sources enable row level security;
alter table public.knowledge_entry_sources enable row level security;
alter table public.knowledge_holders enable row level security;
alter table public.knowledge_entry_holders enable row level security;
alter table public.knowledge_locations enable row level security;
alter table public.knowledge_entry_locations enable row level security;
alter table public.knowledge_relations enable row level security;
alter table public.knowledge_contributions enable row level security;
alter table public.knowledge_contribution_media enable row level security;
alter table public.knowledge_revisions enable row level security;
alter table public.knowledge_verifications enable row level security;
alter table public.field_observations enable row level security;
alter table public.saved_knowledge enable row level security;
alter table public.knowledge_qr_codes enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_message_sources enable row level security;

-- Public discovery
create policy categories_public_select on public.knowledge_categories for select to anon, authenticated using (true);
create policy tags_public_select on public.knowledge_tags for select to anon, authenticated using (true);
create policy entries_public_select on public.knowledge_entries for select to anon, authenticated using (status='published' and visibility='public');
create policy entry_tags_public_select on public.knowledge_entry_tags for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy names_public_select on public.knowledge_names for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy media_public_select on public.knowledge_media for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy sources_public_select on public.knowledge_sources for select to anon, authenticated using (exists(select 1 from public.knowledge_entry_sources es join public.knowledge_entries e on e.id=es.entry_id where es.source_id=id and e.status='published' and e.visibility='public'));
create policy entry_sources_public_select on public.knowledge_entry_sources for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy holders_public_select on public.knowledge_holders for select to anon, authenticated using (public_profile=true and consent_status='granted');
create policy entry_holders_public_select on public.knowledge_entry_holders for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy locations_public_select on public.knowledge_locations for select to anon, authenticated using (true);
create policy entry_locations_public_select on public.knowledge_entry_locations for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy relations_public_select on public.knowledge_relations for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=from_entry_id and e.status='published' and e.visibility='public'));
create policy verifications_public_select on public.knowledge_verifications for select to anon, authenticated using (exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy qr_public_select on public.knowledge_qr_codes for select to anon, authenticated using (active=true and exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));
create policy observations_public_select on public.field_observations for select to anon, authenticated using (status='accepted' and exists(select 1 from public.knowledge_entries e where e.id=entry_id and e.status='published' and e.visibility='public'));

-- Profile
create policy profile_self_select on public.profiles for select to authenticated using (id=auth.uid());
create policy profile_self_insert on public.profiles for insert to authenticated with check (id=auth.uid());
create policy profile_self_update on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());

-- User-owned data
create policy saved_self_all on public.saved_knowledge for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

create policy contribution_self_insert on public.knowledge_contributions for insert to authenticated
with check (contributor_id=auth.uid());

create policy contribution_self_select on public.knowledge_contributions for select to authenticated
using (contributor_id=auth.uid() or public.is_reviewer());

create policy contribution_reviewer_update on public.knowledge_contributions for update to authenticated
using (public.is_reviewer()) with check (public.is_reviewer());

create policy contribution_owner_revision on public.knowledge_contributions for update to authenticated
using (contributor_id=auth.uid() and status='needs_revision')
with check (contributor_id=auth.uid() and status='pending');

create policy contribution_media_self_all on public.knowledge_contribution_media for all to authenticated
using (exists(select 1 from public.knowledge_contributions c where c.id=contribution_id and (c.contributor_id=auth.uid() or public.is_reviewer())))
with check (exists(select 1 from public.knowledge_contributions c where c.id=contribution_id and (c.contributor_id=auth.uid() or public.is_reviewer())));

create policy revisions_self_select on public.knowledge_revisions for select to authenticated
using (contributor_id=auth.uid() or public.is_reviewer());

create policy observations_self_all on public.field_observations for all to authenticated
using (observer_id=auth.uid() or public.is_reviewer())
with check (observer_id=auth.uid() or public.is_reviewer());

-- AI
create policy ai_conversation_self_all on public.ai_conversations for all to authenticated
using (user_id=auth.uid()) with check (user_id=auth.uid());

create policy ai_messages_self_all on public.ai_messages for all to authenticated
using (exists(select 1 from public.ai_conversations c where c.id=conversation_id and c.user_id=auth.uid()))
with check (exists(select 1 from public.ai_conversations c where c.id=conversation_id and c.user_id=auth.uid()));

create policy ai_message_sources_self_all on public.ai_message_sources for all to authenticated
using (exists(
  select 1 from public.ai_messages m
  join public.ai_conversations c on c.id=m.conversation_id
  where m.id=message_id and c.user_id=auth.uid()
))
with check (exists(
  select 1 from public.ai_messages m
  join public.ai_conversations c on c.id=m.conversation_id
  where m.id=message_id and c.user_id=auth.uid()
));

-- Editorial data: reviewer/moderator/admin
create policy entries_editorial_all on public.knowledge_entries for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy categories_editorial_all on public.knowledge_categories for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy tags_editorial_all on public.knowledge_tags for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy names_editorial_all on public.knowledge_names for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy media_editorial_all on public.knowledge_media for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy sources_editorial_all on public.knowledge_sources for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy entry_sources_editorial_all on public.knowledge_entry_sources for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy holders_editorial_all on public.knowledge_holders for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy entry_holders_editorial_all on public.knowledge_entry_holders for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy locations_editorial_all on public.knowledge_locations for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy entry_locations_editorial_all on public.knowledge_entry_locations for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy relations_editorial_all on public.knowledge_relations for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy verifications_editorial_all on public.knowledge_verifications for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy qr_editorial_all on public.knowledge_qr_codes for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());
create policy revisions_reviewer_all on public.knowledge_revisions for all to authenticated using (public.is_reviewer()) with check (public.is_reviewer());

-- Storage: contributor owns folder; reviewers can read/update/delete.
create policy contribution_storage_insert on storage.objects for insert to authenticated
with check (bucket_id='contribution-media' and (storage.foldername(name))[1]=auth.uid()::text);

create policy contribution_storage_select on storage.objects for select to authenticated
using (bucket_id='contribution-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_reviewer()));

create policy contribution_storage_update on storage.objects for update to authenticated
using (bucket_id='contribution-media' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='contribution-media' and (storage.foldername(name))[1]=auth.uid()::text);

create policy contribution_storage_delete on storage.objects for delete to authenticated
using (bucket_id='contribution-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_moderator()));

-- =========================================================
-- SEED TAXONOMY
-- =========================================================

insert into public.knowledge_categories(slug,name,description,icon,sort_order) values
('plants','Plants & Traditional Medicine','Medicinal and useful plants, identification, traditional uses, preparation, and validation.','leaf',1),
('agriculture','Crops & Agriculture','Indigenous crops, seeds, cultivation, seasonal knowledge, and food security.','seedling',2),
('food','Food & Preservation','Traditional foods, ingredients, fermentation, preparation, and preservation.','utensils',3),
('culture','Culture & Oral Knowledge','Stories, names, practices, language, craft, and knowledge passed through communities.','book',4),
('science','Research & Validation','Links between community observations, field documentation, and scientific evidence.','flask',5),
('places','Knowledge Places','Villages, fields, institutions, forests, markets, and other places connected to knowledge.','map',6),
('language','Language & Names','Local names, languages, terminology, pronunciation, and relationships between community names and scientific identification.','languages',7),
('environment','Nature & Environment','Biodiversity, forests, water, seasons, ecological observations and stewardship.','tree',8)
on conflict (slug) do nothing;

insert into public.knowledge_tags(slug,name) values
('khasi','Khasi'),('garo','Garo'),('pnar','Pnar'),('meghalaya','Meghalaya'),
('fieldwork','Field work'),('community','Community knowledge'),('plants','Plants'),
('crops','Crops'),('food','Food'),('research','Research'),('language','Language'),
('culture','Culture'),('environment','Environment')
on conflict (slug) do nothing;

-- =========================================================
-- SEED SAFE STARTER RECORDS
-- =========================================================

insert into public.knowledge_entries
(slug,title,summary,body,category_id,knowledge_type,status,visibility,cultural_context,traditional_use,preparation,safety_notes,evidence_status,featured)
select *
from (values
(
 'tipri-documentation-method',
 'How Tipri Documents Knowledge',
 'A practical framework for recording indigenous and traditional knowledge responsibly.',
 'Tipri treats community knowledge as living knowledge. A useful record should capture local names, language, knowledge holder or source, place, season, observed practice, community context, and what remains uncertain. Scientific claims are kept separate from traditional observations.',
 (select id from public.knowledge_categories where slug='culture'),
 'practice','published','public',
 'Knowledge documentation should credit people and communities rather than presenting shared knowledge as anonymous content.',
 'Use this structure when creating field notes or community contributions.',
 'Record what was actually observed or shared and attach a source or location where appropriate.',
 'Do not publish private or restricted knowledge without consent.',
 'community_documented',true
),
(
 'lakadong-turmeric',
 'Lakadong Turmeric',
 'A Meghalaya turmeric variety associated with the Lakadong area of West Jaintia Hills.',
 'Lakadong turmeric is a locally recognized turmeric variety from Meghalaya. Tipri records it as an agricultural and food-knowledge subject. Specific health claims should be linked to appropriate scientific sources rather than assumed from tradition.',
 (select id from public.knowledge_categories where slug='agriculture'),
 'crop','published','public',
 'Associated with cultivation and agricultural knowledge in the Jaintia Hills.',
 'Cultivated as a turmeric crop and used as a food ingredient.',
 'Document cultivation practices, processing, storage, and local names through field or community sources.',
 'Do not infer medical effects from the name or variety alone.',
 'field_documented',true
),
(
 'indigenous-seed-knowledge',
 'Indigenous Seed Knowledge',
 'Traditional seed selection, storage, exchange and seasonal timing in community agriculture.',
 'Traditional crop knowledge can include seed selection, storage, exchange, planting windows, and adaptation to local conditions. Tipri treats these as field and community observations that should be documented with context.',
 (select id from public.knowledge_categories where slug='agriculture'),
 'practice','published','public',
 'Agricultural knowledge is often passed between generations and can vary by place and crop.',
 'Record how seeds are selected, stored, exchanged and prepared for planting.',
 'Field documentation should capture crop, season, locality and the knowledge holder or source.',
 'Do not assume a traditional method has the same outcome in every environment.',
 'community_documented',false
)
) as seed(slug,title,summary,body,category_id,knowledge_type,status,visibility,cultural_context,traditional_use,preparation,safety_notes,evidence_status,featured)
on conflict (slug) do nothing;

-- =========================================================
-- END
-- =========================================================
