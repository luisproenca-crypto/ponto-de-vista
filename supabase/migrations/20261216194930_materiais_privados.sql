insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('pontogeo-materiais','pontogeo-materiais',false,20971520,
  array['image/jpeg','image/png','image/webp','application/pdf']);

-- Invoker keeps pggeo_items RLS (including scheduled releases) in effect.
create function pontogeo_private.can_read_material(object_name text)
returns boolean language sql stable security invoker set search_path = ''
as $$
  select (select public.pggeo_professor()) or exists (
    select 1 from public.pggeo_items i
    where i.state = 'live' and i.kind <> 'aluno' and (
      i.body #>> '{lesson,pdf}' = '/api/materiais/' || object_name
      or exists (
        select 1 from jsonb_each(case when jsonb_typeof(i.body->'media')='object'
          then i.body->'media' else '{}'::jsonb end) m
        where m.value->>'url' = '/api/materiais/' || object_name
      )
    )
  )
$$;
revoke all on function pontogeo_private.can_read_material(text) from public,anon;
grant execute on function pontogeo_private.can_read_material(text) to authenticated;
create policy pggeo_material_read on storage.objects for select to authenticated
using (bucket_id='pontogeo-materiais' and pontogeo_private.can_read_material(name));
create policy pggeo_material_insert on storage.objects for insert to authenticated
with check (bucket_id='pontogeo-materiais' and (select public.pggeo_professor())
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp|pdf)$');
