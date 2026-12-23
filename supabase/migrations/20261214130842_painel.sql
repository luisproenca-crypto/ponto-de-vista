-- A autorização acompanha o endereço confirmado pelo Supabase Auth.
create schema pontogeo_private;
revoke all on schema pontogeo_private from public, anon, authenticated;
grant usage on schema pontogeo_private to authenticated;

create function pontogeo_private.is_teacher() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = (select auth.uid())
      and lower(email) = 'profluis.pontodevista@gmail.com'
      and email_confirmed_at is not null and deleted_at is null
      and is_anonymous is not true
      and (banned_until is null or banned_until <= now())
  );
$$;
revoke all on function pontogeo_private.is_teacher() from public, anon;
grant execute on function pontogeo_private.is_teacher() to authenticated;

create function public.pggeo_professor() returns boolean
language sql stable security invoker set search_path = ''
as $$ select pontogeo_private.is_teacher() $$;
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
create policy visible_items on public.pggeo_items for select to authenticated using (
  (select public.pggeo_professor()) or
  (state='live' and kind <> 'aluno' and (select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false')
);
create policy teacher_create on public.pggeo_items for insert to authenticated with check ((select public.pggeo_professor()));
create policy teacher_edit on public.pggeo_items for update to authenticated using ((select public.pggeo_professor())) with check ((select public.pggeo_professor()));
