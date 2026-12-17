-- Los asesores captan propiedades: suben los datos, envían el enlace y la administración publica.
create function public.captar_propiedad(p jsonb,p_tipo text) returns jsonb language plpgsql security definer set search_path='' as $f$
declare u uuid:=auth.uid(); e jsonb; pid text:='v'||replace(gen_random_uuid()::text,'-',''); f text; n text; a public.altas; co numeric; fs text[]; vs text[];
begin
  if not privado.es_equipo() or privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then raise exception 'Los contratos todavía no están habilitados. Avise a la administración.'; end if;
  if p_tipo not in ('Exclusiva','Exclusiva compartida','Sin exclusividad') then raise exception 'Elija el tipo de contrato.'; end if;
  n:=initcap(btrim(regexp_replace(coalesce(p->>'dev',''),'\s+',' ','g'))); f:=regexp_replace(coalesce(p->>'tel',''),'[^0-9]','','g'); if char_length(f)=10 then f:='1'||f; end if;
  if char_length(n)<2 then raise exception 'Escriba el nombre del propietario.'; end if;
  if char_length(f) not between 11 and 15 then raise exception 'Escriba el teléfono del propietario, con código de área.'; end if;
  if coalesce((p->>'price')::numeric,0)<=0 then raise exception 'Escriba el precio.'; end if;
  if coalesce(p->>'city','')='' then raise exception 'Elija la ciudad.'; end if;
  if (select count(*) from public.altas where creado_por=u and creado>now()-interval '1 day')>=20 then raise exception 'Llegó al límite de captaciones por hoy.'; end if;
  select coalesce(array_agg(v order by o),'{}') into fs from jsonb_array_elements_text(coalesce(p->'fotos','[]'::jsonb)) with ordinality x(v,o) where v like 'https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/fotos/%';
  select coalesce(array_agg(v order by o),'{}') into vs from jsonb_array_elements_text(coalesce(p->'vids','[]'::jsonb)) with ordinality x(v,o) where v like 'https://iupuqxexefuypcypdpil.supabase.co/storage/v1/object/public/fotos/%';
  co:=coalesce(nullif(e->>'comm','')::numeric,5);
  insert into public.propiedades(id,titulo,tipo,zona,precio,habitaciones,banos,parqueos,metros,estado,entrega,descripcion,amenidades,fotos,videos,provincia,ciudad,sector,publicada,autorizada)
  values(pid,coalesce(nullif(p->>'title',''),'Propiedad'),coalesce(p->>'type','Apartamento'),coalesce(p->>'zone',''),(p->>'price')::numeric,coalesce((p->>'beds')::int,0),coalesce((p->>'baths')::numeric,0),coalesce((p->>'park')::int,0),coalesce((p->>'m2')::numeric,0),coalesce(p->>'estado',''),coalesce(p->>'entrega',''),coalesce(p->>'desc',''),
    coalesce((select array_agg(v) from jsonb_array_elements_text(coalesce(p->'amen','[]'::jsonb)) v),'{}'),fs,vs,coalesce(p->>'prov',''),p->>'city',coalesce(p->>'sector',''),false,false);
  insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(pid,n,co,(p-'fotos'-'vids')||jsonb_build_object('dev',n,'tel',f,'comm',co,'captador',u::text,'pics',to_jsonb(fs),'vids',to_jsonb(vs),'docs',coalesce(p->'docs','[]'::jsonb),'pub',false,'auth',false,'status','Disponible','at',(extract(epoch from now())*1000)::bigint));
  insert into public.altas(llave,nombre,telefono,correo,tipo,dias,comision,propiedad_id,fotos,videos,creado_por)
  values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),n,f,coalesce(lower(nullif(p->>'mail','')),''),p_tipo,90,co,pid,fs,vs,u) returning * into a;
  if a.correo<>'' then perform privado.alta_correo_envia(a,'enlace'); end if;
  return jsonb_build_object('id',a.id,'llave',a.llave,'codigo',a.codigo,'nombre',a.nombre,'telefono',a.telefono,'correo',a.correo,'comision',a.comision,'propiedad_id',pid);
end $f$;

create function public.mis_captaciones() returns jsonb language sql stable security definer set search_path='' as $f$
 select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'llave',a.llave,'codigo',a.codigo,'nombre',a.nombre,'telefono',a.telefono,'correo',a.correo,'comision',a.comision,'propiedad_id',a.propiedad_id,'titulo',p.titulo,
   'estado',case when p.publicada then 'Publicada' when k.estado='Firmado' then 'Firmada, espera aprobación' when k.estado in('Enviado','Por firmar') then 'Revisando' when a.vence<now() then 'Enlace vencido' when a.abierto is not null then 'Revisando' else 'Enlace enviado' end) order by a.creado desc),'[]'::jsonb)
 from public.altas a left join public.propiedades p on p.id=a.propiedad_id left join public.contratos k on k.id=a.contrato_id where a.creado_por=(select auth.uid()) and a.creado>now()-interval '120 days' $f$;
revoke all on function public.captar_propiedad(jsonb,text),public.mis_captaciones() from public,anon; grant execute on function public.captar_propiedad(jsonb,text),public.mis_captaciones() to authenticated;

do $$ declare d text; n text; begin d:=pg_get_functiondef('privado.al_firmar()'::regprocedure); n:=replace(d,'where z.contrato_id=new.id and z.propia)','where z.contrato_id=new.id and (z.propia or z.creado_por in (select id from public.equipo where rol=''vendedor'')))'); if n=d then raise exception 'al_firmar'; end if; execute n; end $$;
alter policy fotos_subir on storage.objects with check (bucket_id='fotos' and (select privado.es_equipo()));
alter policy fotos_ver on storage.objects using (bucket_id='fotos' and (select privado.es_equipo()));
alter policy propiedad_subir on storage.objects with check (bucket_id='expedientes' and name like 'propiedad/%' and (select privado.es_equipo()));
do $$ declare d text; n text; begin d:=pg_get_functiondef('privado.mov()'::regprocedure); n:=replace(d,$a$if n->>'precio' is distinct from o->>'precio' and$a$,$a$if (n->>'precio')::numeric is distinct from (o->>'precio')::numeric and$a$); if n=d then raise exception 'mov'; end if; execute n; end $$;
-- Aplicada aparte como «avisos_al_dueno»: movimientos en tiempo real, aviso de captación nueva y de «Lista para publicar», tabla vistos.
