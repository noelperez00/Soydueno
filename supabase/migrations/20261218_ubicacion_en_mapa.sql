-- Ubicación en el mapa. La exacta queda en propiedades_internas (solo el equipo); la tabla pública guarda solo la aproximada (3 decimales, unos 100 m).
alter table public.propiedades add column if not exists lat numeric(9,3), add column if not exists lng numeric(9,3);
alter table public.propiedades_internas add column if not exists lat numeric(9,6), add column if not exists lng numeric(9,6);
alter table public.propiedades drop constraint if exists propiedades_ubicacion_rd;
alter table public.propiedades add constraint propiedades_ubicacion_rd check ((lat is null and lng is null) or (lat between 17.3 and 20.1 and lng between -72.1 and -68.2));
create or replace function privado.ubica(p_id text, p jsonb) returns void language plpgsql set search_path to '' as $$
declare a numeric; o numeric;
begin
  if not (p ? 'lat') then return; end if;
  begin a:=nullif(p->>'lat','')::numeric; o:=nullif(p->>'lng','')::numeric; exception when others then a:=null; o:=null; end;
  if a is null or o is null or a not between 17.3 and 20.1 or o not between -72.1 and -68.2 then a:=null; o:=null; end if;
  update public.propiedades set lat=round(a,3), lng=round(o,3) where id=p_id;
  update public.propiedades_internas set lat=round(a,6), lng=round(o,6) where propiedad_id=p_id;
end $$;
create or replace view public.catalogo as
 SELECT id,
    titulo AS title, tipo AS type, zona AS zone, uso AS use,
    (CASE WHEN consultar THEN NULL::numeric ELSE precio END)::numeric(14,2) AS price,
    habitaciones AS beds, banos AS baths, parqueos AS park, metros AS m2, alquiler AS rent, estatus AS status, estado, entrega, avance,
    descripcion AS "desc", amenidades AS amen, fotos, plan, unidades,
    ((jsonb_build_object('aut', autorizada, 'tit', titulo_revisado) ||
        CASE WHEN (estado = ANY (ARRAY['En construcción'::text, 'En planos'::text])) THEN jsonb_build_object('per', permisos) ELSE '{}'::jsonb END) ||
        CASE WHEN fideicomiso THEN '{"fid": true}'::jsonb ELSE '{}'::jsonb END) AS exp,
    provincia AS prov, ciudad AS city, sector, destacada AS star, creado AS at,
    COALESCE(fotos[1], ''::text) AS foto, cardinality(fotos) AS nf, videos,
    lat, lng
   FROM propiedades
  WHERE (publicada AND (autorizada OR consultar) AND (estatus <> 'Vendida'::text));
CREATE OR REPLACE FUNCTION public.guardar_propiedad(p_id text, p jsonb, interno jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  insert into public.propiedades as x(id,titulo,tipo,zona,uso,precio,habitaciones,banos,parqueos,metros,alquiler,estatus,estado,entrega,avance,descripcion,amenidades,fotos,plan,unidades,autorizada,titulo_revisado,permisos,fideicomiso,publicada,consultar,provincia,ciudad,sector,destacada)
  values(p_id,p->>'title',p->>'type',p->>'zone',coalesce(nullif(p->>'use',''),'Vivir e invertir'),case when coalesce((p->>'consultar')::boolean,false) then 0 else (p->>'price')::numeric end,coalesce((p->>'beds')::int,0),coalesce((p->>'baths')::numeric,0),coalesce((p->>'park')::int,0),coalesce((p->>'m2')::numeric,0),coalesce((p->>'rent')::numeric,0),
    coalesce(p->>'status','Disponible'),coalesce(p->>'estado',''),coalesce(p->>'entrega',''),coalesce((p->>'avance')::int,0),coalesce(p->>'desc',''),
    coalesce((select array_agg(v) from jsonb_array_elements_text(p->'amen') v),'{}'),coalesce((select array_agg(v) from jsonb_array_elements_text(p->'fotos') v),'{}'),
    nullif(p->'plan','null'::jsonb),coalesce(p->'unidades','[]'::jsonb),coalesce((p->>'auth')::boolean,false),coalesce((p->>'tit')::boolean,false),coalesce((p->>'per')::boolean,false),coalesce((p->>'fid')::boolean,false),coalesce((p->>'pub')::boolean,false) and (coalesce((p->>'auth')::boolean,false) or coalesce((p->>'consultar')::boolean,false)),coalesce((p->>'consultar')::boolean,false),
    coalesce(p->>'prov',''),coalesce(p->>'city',''),coalesce(p->>'sector',''),coalesce((p->>'star')::boolean,false))
  on conflict(id) do update set (titulo,tipo,zona,uso,precio,habitaciones,banos,parqueos,metros,alquiler,estatus,estado,entrega,avance,descripcion,amenidades,fotos,plan,unidades,autorizada,titulo_revisado,permisos,fideicomiso,publicada,consultar,provincia,ciudad,sector,destacada)
    =(excluded.titulo,excluded.tipo,excluded.zona,excluded.uso,excluded.precio,excluded.habitaciones,excluded.banos,excluded.parqueos,excluded.metros,excluded.alquiler,excluded.estatus,excluded.estado,excluded.entrega,excluded.avance,excluded.descripcion,excluded.amenidades,excluded.fotos,excluded.plan,excluded.unidades,excluded.autorizada,excluded.titulo_revisado,excluded.permisos,excluded.fideicomiso,excluded.publicada,excluded.consultar,excluded.provincia,excluded.ciudad,excluded.sector,excluded.destacada);
  update public.propiedades set videos=coalesce((select array_agg(v order by o) from jsonb_array_elements_text(coalesce(p->'vids','[]'::jsonb)) with ordinality x(v,o)),'{}') where id=p_id;
  insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(p_id,coalesce(interno->>'dev',''),coalesce((interno->>'comm')::numeric,5),interno)
  on conflict(propiedad_id) do update set constructora=excluded.constructora,comision=excluded.comision,doc=excluded.doc;
  perform privado.ubica(p_id,p);
end $function$
;
CREATE OR REPLACE FUNCTION public.captar_propiedad(p jsonb, p_tipo text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  perform privado.ubica(pid,p);
  insert into public.altas(llave,nombre,telefono,correo,tipo,dias,comision,propiedad_id,fotos,videos,creado_por)
  values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),n,f,coalesce(lower(nullif(p->>'mail','')),''),p_tipo,90,co,pid,fs,vs,u) returning * into a;
  if a.correo<>'' then perform privado.alta_correo_envia(a,'enlace'); end if;
  perform privado.avisar('duenos','Captación nueva',coalesce((select nombre from public.equipo where id=u),'Un asesor')||' envió el enlace a '||n||'. '||coalesce(nullif(p->>'title',''),'Propiedad')||'.');
  return jsonb_build_object('id',a.id,'llave',a.llave,'codigo',a.codigo,'nombre',a.nombre,'telefono',a.telefono,'correo',a.correo,'comision',a.comision,'propiedad_id',pid);
end $function$
;
select privado.ubica('riviera-golf-playa-dorada','{"lat":19.7715,"lng":-70.6560}'::jsonb) where exists(select 1 from public.propiedades where id='riviera-golf-playa-dorada' and lat is null);
alter view public.catalogo set (security_invoker = true);
