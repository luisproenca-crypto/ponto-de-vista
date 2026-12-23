-- Pilot restrictions supplement the existing publication and release rules.
create table pontogeo_private.lesson_pilots (
  lesson uuid primary key references public.pggeo_items(id) on delete cascade,
  student uuid references auth.users(id) on delete set null
);
revoke all on pontogeo_private.lesson_pilots from public,anon,authenticated;
alter table pontogeo_private.lesson_pilots enable row level security;

create function pontogeo_private.can_read_pilot(target uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select not exists (
    select 1 from pontogeo_private.lesson_pilots p where p.lesson=target
    and (p.student is null or p.student is distinct from auth.uid())
  ) or pontogeo_private.is_teacher()
$$;
revoke all on function pontogeo_private.can_read_pilot(uuid) from public,anon;
grant execute on function pontogeo_private.can_read_pilot(uuid) to authenticated;
create policy pilot_access on public.pggeo_items as restrictive for select to authenticated
using (pontogeo_private.can_read_pilot(id));

-- The scoring RPC runs as its owner, so enforce the same boundary on scoring.
create function pontogeo_private.check_pilot_progress() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if not pontogeo_private.can_read_pilot(new.lesson) then
    raise exception 'Aula indisponível' using errcode='42501';
  end if;
  return new;
end $$;
revoke all on function pontogeo_private.check_pilot_progress() from public,anon,authenticated;
create trigger check_pilot_progress before insert or update on public.pggeo_progress
for each row execute function pontogeo_private.check_pilot_progress();
