create table public.pggeo_progress(
 student uuid not null references auth.users(id) on delete cascade,
 lesson uuid not null references public.pggeo_items(id) on delete cascade,
 revision text not null, best integer not null, total integer not null,
 attempts integer not null default 1, updated timestamptz not null default now(),
 primary key(student,lesson)
);
alter table public.pggeo_progress enable row level security;
revoke all on public.pggeo_progress from public,anon,authenticated;
grant select on public.pggeo_progress to authenticated;
create policy own_progress on public.pggeo_progress for select to authenticated using (student=(select auth.uid()));
alter policy visible_items on public.pggeo_items using (
 (select public.pggeo_professor()) or
 (state='live' and kind <> 'aluno' and (select auth.uid()) is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and coalesce((body->'lesson'->>'release')::bigint,0)<=extract(epoch from now())*1000)
);
create function pontogeo_private.review_lesson(target uuid,version timestamptz,answers int[]) returns int
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); qs jsonb; points int; n int;
begin
 if uid is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then raise exception 'login'; end if;
 select body->'questions' into qs from public.pggeo_items
 where id=target and kind='aula' and state='live' and changed=version and
 coalesce((body->'lesson'->>'release')::bigint,0)<=extract(epoch from now())*1000 for share;
 n:=jsonb_array_length(qs);
 if n is null or n=0 or cardinality(answers) is distinct from n then raise exception 'revision'; end if;
 select count(*) filter(where answers[i::int]=(q->>'correct')::int) into points
 from jsonb_array_elements(qs) with ordinality t(q,i);
 insert into public.pggeo_progress as p(student,lesson,revision,best,total)
 values(uid,target,md5(qs::text),points,n)
 on conflict(student,lesson) do update set
 best=case when p.revision=excluded.revision then greatest(p.best,excluded.best) else excluded.best end,
 attempts=case when p.revision=excluded.revision then p.attempts+1 else 1 end,
 updated=now(),revision=excluded.revision,total=n;
 return points;
end $$;
create function public.pggeo_review(target uuid,version timestamptz,answers int[]) returns int
language sql security invoker set search_path='' as $$select pontogeo_private.review_lesson(target,version,answers)$$;
create function public.pggeo_results() returns table(lesson uuid,best int,total int,attempts int)
language sql stable security invoker set search_path='' as $$
select p.lesson,p.best,p.total,p.attempts from public.pggeo_progress p join public.pggeo_items i on i.id=p.lesson
where p.student=auth.uid() and i.state='live' and md5((i.body->'questions')::text)=p.revision
$$;
revoke all on function pontogeo_private.review_lesson(uuid,timestamptz,int[]),public.pggeo_review(uuid,timestamptz,int[]),public.pggeo_results() from public,anon;
grant execute on function pontogeo_private.review_lesson(uuid,timestamptz,int[]),public.pggeo_review(uuid,timestamptz,int[]),public.pggeo_results() to authenticated;
