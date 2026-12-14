-- Run once in a Supabase project. Composite keys scope identical UUIDs to their owner.
begin;
create table public.examlab_records (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 id uuid not null,
 kind text not null check (kind in ('bank','draft','result')),
 name text not null check (char_length(name) between 1 and 140),
 data jsonb not null check (jsonb_typeof(data->'items')='array' and data ? 'items'
    and jsonb_array_length(data->'items') between 1 and 2000
    and octet_length(data::text)<=2400000),
 updated_at timestamptz not null default now(),
 primary key(owner,id)
);
create index examlab_recent on public.examlab_records(owner,updated_at desc);
alter table public.examlab_records enable row level security;
revoke all on public.examlab_records from public, anon, authenticated;
grant select,insert,update,delete on public.examlab_records to authenticated;
create policy own_exam_records on public.examlab_records for all to authenticated
 using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
commit;
