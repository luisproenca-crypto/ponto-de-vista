-- Nullable additions preserve previous grades and attempts. Existing own_progress RLS applies.
alter table public.pggeo_progress
  add column practice_revision text,
  add column missed int[],
  add column learned_on date,
  add column review_stage int,
  add column last_spaced date;

create function pontogeo_private.next_review(anchor_day date, stage int, last_day date)
returns date language sql immutable set search_path='' as $$
  select case when stage between 0 and 2 and anchor_day is not null
    then greatest(anchor_day + (array[1,7,30])[stage+1], last_day + 1) end
$$;

create function public.pggeo_agenda()
returns table(lesson uuid, missed int[], stage int, due date, today date)
language sql stable security invoker set search_path='' as $$
  with active as (
    select p.*, p.practice_revision=p.revision as tracked
    from public.pggeo_progress p join public.pggeo_results() r on r.lesson=p.lesson
    where p.student=auth.uid()
  )
  select a.lesson, case when tracked then a.missed end,
    case when tracked then a.review_stage else 0 end,
    pontogeo_private.next_review(
      case when a.best*5>=a.total*4 then
        coalesce(case when tracked then a.learned_on end,(a.updated at time zone 'America/Sao_Paulo')::date) end,
      case when tracked then a.review_stage else 0 end,
      case when tracked then a.last_spaced end),
    (now() at time zone 'America/Sao_Paulo')::date
  from active a
$$;

-- Full quizzes delegate scoring to the existing function. Error drills only change missed.
create function pontogeo_private.practice(target uuid, version timestamptz, answers int[], subset int[])
returns int language plpgsql security definer set search_path='' as $$
declare
  uid uuid:=auth.uid();
  today date:=(now() at time zone 'America/Sao_Paulo')::date;
  qs jsonb; n int; rev text; wrong int[]; points int;
  prev public.pggeo_progress%rowtype;
  anchor_day date; stage int:=0; last_day date; due date;
begin
  if uid is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'false'
    or not pontogeo_private.can_read_pilot(target) then raise exception 'login'; end if;
  select body->'questions' into qs from public.pggeo_items
    where id=target and kind='aula' and state='live' and changed=version
      and coalesce((body->'lesson'->>'release')::bigint,0)<=extract(epoch from now())*1000 for share;
  n:=jsonb_array_length(qs);
  rev:=md5(qs::text);
  if coalesce(n,0)=0 or cardinality(answers) is distinct from coalesce(cardinality(subset),n)
     or array_ndims(answers) is distinct from 1 or array_lower(answers,1)<>1 then raise exception 'revision'; end if;
  select * into prev from public.pggeo_progress where student=uid and lesson=target for update;
  if prev.revision=rev then
    if prev.practice_revision=rev then
      stage:=prev.review_stage; last_day:=prev.last_spaced; anchor_day:=prev.learned_on;
    end if;
    if prev.best*5>=n*4 and anchor_day is null then
      anchor_day:=(prev.updated at time zone 'America/Sao_Paulo')::date;
    end if;
  end if;
  if subset is not null and (prev.revision is distinct from rev or prev.practice_revision is distinct from rev
    or subset is distinct from prev.missed or cardinality(subset)=0) then raise exception 'stale drill'; end if;
  select array(select idx from (
    select i, case when subset is null then i-1 else subset[i] end as idx
    from generate_series(1,cardinality(answers)) i
  ) a where answers[i] is distinct from (qs->idx->>'correct')::int order by i) into wrong;
  if subset is not null then
    update public.pggeo_progress set missed=wrong where lesson=target and student=uid;
    return cardinality(subset)-cardinality(wrong);
  end if;
  points:=pontogeo_private.review_lesson(target,version,answers);
  if points*5>=n*4 then
    due:=pontogeo_private.next_review(anchor_day,stage,last_day);
    if anchor_day is null then anchor_day:=today;
    elsif due<=today then stage:=stage+1; last_day:=today; end if;
  end if;
  update public.pggeo_progress set practice_revision=rev,missed=wrong,
    learned_on=anchor_day,review_stage=stage,last_spaced=last_day
    where student=uid and lesson=target;
  return points;
end $$;

create function public.pggeo_review_v2(target uuid, version timestamptz, answers int[], subset int[] default null)
returns int language sql security invoker set search_path='' as $$
  select pontogeo_private.practice(target,version,answers,subset)
$$;

revoke all on function pontogeo_private.next_review(date,int,date),pontogeo_private.practice(uuid,timestamptz,int[],int[]),
  public.pggeo_agenda(),public.pggeo_review_v2(uuid,timestamptz,int[],int[]) from public,anon;
grant execute on function pontogeo_private.next_review(date,int,date),pontogeo_private.practice(uuid,timestamptz,int[],int[]),
  public.pggeo_agenda(),public.pggeo_review_v2(uuid,timestamptz,int[],int[]) to authenticated;

do $$
begin
  if pontogeo_private.next_review(date '2026-12-17',0,null) is distinct from date '2026-12-18'
    or pontogeo_private.next_review(date '2026-12-17',1,date '2026-12-18') is distinct from date '2026-12-24'
    or pontogeo_private.next_review(date '2026-12-17',2,date '2026-12-24') is distinct from date '2027-01-16'
    or pontogeo_private.next_review(date '2026-12-17',1,date '2026-12-29') is distinct from date '2026-12-30'
    or pontogeo_private.next_review(date '2026-12-17',3,null) is not null
    or pontogeo_private.next_review(null,0,null) is not null then raise exception 'invalid schedule'; end if;
end $$;
