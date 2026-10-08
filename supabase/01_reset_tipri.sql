-- TIPRI AI — CLEAN RESET
-- Run this FIRST in Supabase SQL Editor.
-- It removes the old Tipri public schema objects and contribution-media storage,
-- while leaving auth.users untouched.

begin;

drop policy if exists contribution_media_insert on storage.objects;
drop policy if exists contribution_media_select on storage.objects;
drop policy if exists contribution_media_update on storage.objects;
drop policy if exists contribution_media_delete on storage.objects;

delete from storage.objects where bucket_id = 'contribution-media';
delete from storage.buckets where id = 'contribution-media';

drop trigger if exists on_auth_user_created on auth.users;

drop table if exists public.ai_message_sources cascade;
drop table if exists public.ai_messages cascade;
drop table if exists public.ai_conversations cascade;
drop table if exists public.knowledge_revisions cascade;
drop table if exists public.knowledge_contribution_media cascade;
drop table if exists public.knowledge_contributions cascade;
drop table if exists public.field_observations cascade;
drop table if exists public.knowledge_qr_codes cascade;
drop table if exists public.saved_knowledge cascade;
drop table if exists public.knowledge_verifications cascade;
drop table if exists public.knowledge_relations cascade;
drop table if exists public.knowledge_entry_locations cascade;
drop table if exists public.knowledge_locations cascade;
drop table if exists public.knowledge_entry_holders cascade;
drop table if exists public.knowledge_holders cascade;
drop table if exists public.knowledge_entry_sources cascade;
drop table if exists public.knowledge_sources cascade;
drop table if exists public.knowledge_media cascade;
drop table if exists public.knowledge_names cascade;
drop table if exists public.knowledge_entry_tags cascade;
drop table if exists public.knowledge_tags cascade;
drop table if exists public.knowledge_entries cascade;
drop table if exists public.knowledge_categories cascade;
drop table if exists public.profiles cascade;

drop function if exists public.is_moderator() cascade;
drop function if exists public.is_reviewer() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.handle_new_user() cascade;

commit;
