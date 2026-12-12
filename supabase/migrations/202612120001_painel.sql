-- Aplique apenas no projeto escolhido. A concessão ao professor exige e-mail confirmado.
begin;
create schema if not exists pontogeo_private;
revoke all on schema pontogeo_private from public, anon, authenticated;
create table pontogeo_private.professores (
  id uuid primary key references auth.users(id) on delete cascade
);
revoke all on pontogeo_private.professores from public, anon, authenticated;
create function public.pggeo_professor() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from pontogeo_private.professores where id = auth.uid());
$$;
revoke all on function public.pggeo_professor() from public, anon;
grant execute on function public.pggeo_professor() to authenticated;

create table public.pggeo_items (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('aula','exercicio','simulado','dino','aluno')),
 title text not null check(length(trim(title)) between 1 and 140),
 body jsonb not null check(jsonb_typeof(body)='object' and octet_length(body::text)<=120000),
 state text not null check(state in ('draft','live','archive')),
 changed timestamptz not null default now(),
 constraint private_roster check(kind <> 'aluno' or state <> 'live')
);
create unique index pggeo_student_email on public.pggeo_items(lower(trim(body->>'email'))) where kind='aluno' and state <> 'archive';
alter table public.pggeo_items enable row level security;
revoke all on public.pggeo_items from public,anon,authenticated;
grant select, insert, update on public.pggeo_items to authenticated;
create policy teacher_read on public.pggeo_items for select to authenticated using ((select public.pggeo_professor()));
create policy learner_read on public.pggeo_items for select to authenticated using (state='live' and kind <> 'aluno');
create policy teacher_create on public.pggeo_items for insert to authenticated with check ((select public.pggeo_professor()));
create policy teacher_edit on public.pggeo_items for update to authenticated using ((select public.pggeo_professor())) with check ((select public.pggeo_professor()));

-- Execute a concessão abaixo apenas para a conta verificada do professor.
insert into pontogeo_private.professores(id)
select id from auth.users
where lower(email)='profluis.pontodevista@gmail.com' and email_confirmed_at is not null
on conflict do nothing;
commit;
