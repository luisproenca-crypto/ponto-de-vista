alter table public.pggeo_notes add column reflection smallint check (reflection between 0 and 15);
grant update(reflection) on public.pggeo_notes to authenticated;
create policy notes_reflect on public.pggeo_notes for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));
