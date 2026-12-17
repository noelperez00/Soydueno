-- Videos de la propiedad y documentos privados.
alter table public.propiedades add column videos text[] not null default '{}' check(cardinality(videos)<=6);
alter table public.altas add column videos text[] not null default '{}' check(cardinality(videos)<=8);
do $$ declare d text; n text; begin
  d:=pg_get_functiondef('public.guardar_propiedad(text,jsonb,jsonb)'::regprocedure);
  n:=replace(d,'  insert into public.propiedades_internas(',$a$  update public.propiedades set videos=coalesce((select array_agg(v order by o) from jsonb_array_elements_text(coalesce(p->'vids','[]'::jsonb)) with ordinality x(v,o)),'{}') where id=p_id;
  insert into public.propiedades_internas($a$); if n=d then raise exception 'guardar'; end if; execute n;
  d:=pg_get_functiondef('public.alta_completar(uuid,jsonb,text,text)'::regprocedure);
  n:=replace(d,'amenidades=am,fotos=fs where id=pid;',$a$amenidades=am,fotos=fs,videos=coalesce((select array_agg(v order by o) from jsonb_array_elements_text(coalesce(p->'videos','[]'::jsonb)) with ordinality x(v,o) where v=any(a.videos) or v=any(propiedades.videos)),'{}') where id=pid;$a$);
  if n=d then raise exception 'alta 1'; end if; d:=n; n:=replace(d,$a$'pics',to_jsonb(q.fotos))$a$,$a$'pics',to_jsonb(q.fotos),'vids',to_jsonb(q.videos))$a$); if n=d then raise exception 'alta 2'; end if; execute n;
end $$;
create or replace view public.catalogo with (security_invoker=true) as
 select id,titulo as title,tipo as type,zona as zone,uso as use,(case when consultar then null::numeric else precio end)::numeric(14,2) as price,habitaciones as beds,banos as baths,parqueos as park,metros as m2,alquiler as rent,estatus as status,estado,entrega,avance,descripcion as "desc",amenidades as amen,fotos,plan,unidades,
  jsonb_build_object('aut',autorizada,'tit',titulo_revisado)||case when estado in ('En construcción','En planos') then jsonb_build_object('per',permisos) else '{}'::jsonb end||case when fideicomiso then '{"fid": true}'::jsonb else '{}'::jsonb end as exp,
  provincia as prov,ciudad as city,sector,destacada as star,creado as at,coalesce(fotos[1],'') as foto,cardinality(fotos) as nf,videos
 from public.propiedades where publicada and (autorizada or consultar) and estatus<>'Vendida';
update storage.buckets set file_size_limit=209715200,allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'] where id='fotos';
update storage.buckets set file_size_limit=26214400,allowed_mime_types=array['image/jpeg','application/pdf'] where id='expedientes';
create policy propiedad_subir on storage.objects for insert to authenticated with check (bucket_id='expedientes' and name like 'propiedad/%' and (select privado.es_dueno()));
