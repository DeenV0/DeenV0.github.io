-- Only for the empty, disposable CI database
create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as
$$select current_setting('request.jwt.claim.sub',true)::uuid$$;
grant usage on schema auth to authenticated;
insert into auth.users values ('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');
\ir schema.sql
set role authenticated;
set request.jwt.claim.sub='11111111-1111-1111-1111-111111111111';
insert into examlab_records(id,kind,name,data) values ('33333333-3333-3333-3333-333333333333','draft','A','{"items":[1]}');
set request.jwt.claim.sub='22222222-2222-2222-2222-222222222222';
do $$
begin
 if exists(select 1 from examlab_records) then raise exception 'cross read'; end if;
 update examlab_records set name='B'; if found then raise exception 'cross update'; end if;
 delete from examlab_records; if found then raise exception 'cross delete'; end if;
 begin
 insert into examlab_records(owner,id,kind,name,data) values ('11111111-1111-1111-1111-111111111111','44444444-4444-4444-4444-444444444444','bank','B','{"items":[1]}');
 raise exception 'cross insert';
 exception when insufficient_privilege then null; end;
end $$;
insert into examlab_records(id,kind,name,data) values ('33333333-3333-3333-3333-333333333333','bank','B','{"items":[2]}');
set request.jwt.claim.sub='11111111-1111-1111-1111-111111111111';
do $$begin if (select count(*) from examlab_records)<>1 or (select name from examlab_records)<>'A' then raise exception 'isolation'; end if;end$$;
reset role;
alter table auth.users add column last_sign_in_at timestamptz default now();
\ir delete-account.sql
set role authenticated;
do $$begin
 if has_function_privilege('anon','public.examlab_delete_self(uuid)','execute') then raise exception 'anon'; end if;
 if public.examlab_delete_self('22222222-2222-2222-2222-222222222222') then raise exception 'wrong owner'; end if;
 if not public.examlab_delete_self(auth.uid()) then raise exception 'delete'; end if;
 if exists(select from public.examlab_records) then raise exception 'cascade'; end if;
end$$;
reset role;
update auth.users set last_sign_in_at = now() - interval '20 minutes';
set role authenticated;
set request.jwt.claim.sub='22222222-2222-2222-2222-222222222222';
do $$begin
 if public.examlab_delete_self(auth.uid()) then raise exception 'stale'; end if;
 if (select count(*) from public.examlab_records)<>1 then raise exception 'other owner'; end if;
end$$;
