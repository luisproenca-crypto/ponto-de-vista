create table public.pggeo_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.pggeo_items(id) on delete cascade,
  task text not null check (char_length(task) between 1 and 12000),
  answer text not null check (char_length(answer) between 1 and 5000 and answer ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
create index pggeo_notes_history on public.pggeo_notes(owner_id,lesson_id,created_at desc,id desc);
alter table public.pggeo_notes enable row level security;
revoke all on public.pggeo_notes from public, anon, authenticated;
grant select,delete,insert(owner_id,lesson_id,task,answer) on public.pggeo_notes to authenticated;
create policy notes_read on public.pggeo_notes for select to authenticated
using (owner_id = (select auth.uid()));
create policy notes_delete on public.pggeo_notes for delete to authenticated
using (owner_id = (select auth.uid()));
create policy notes_write on public.pggeo_notes for insert to authenticated
with check (
  owner_id = (select auth.uid()) and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false'
  and exists (select 1 from public.pggeo_items i where i.id=lesson_id and i.kind='aula'
    and i.state='live' and coalesce((i.body->'lesson'->>'release')::bigint,0) <= extract(epoch from now())*1000)
);
