-- Install once in the dedicated ExamLab project. Installation does not delete data.
begin;
create or replace function public.examlab_delete_self(confirm_owner uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or me is distinct from confirm_owner then return false; end if;
  -- The foreign key in schema.sql cascades to this user's private records only.
  delete from auth.users where id = me and last_sign_in_at >= now() - interval '10 minutes';
  return found;
end;
$$;
revoke all on function public.examlab_delete_self(uuid) from public, anon, authenticated;
grant execute on function public.examlab_delete_self(uuid) to authenticated;
commit;
