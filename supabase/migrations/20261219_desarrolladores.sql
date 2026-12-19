-- Desarrolladores con perfil propio, beneficios con vencimiento, registro de cambios y datos que faltan.
alter table public.propiedades add column if not exists beneficios jsonb not null default '[]'::jsonb;

create table if not exists public.desarrolladores(
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  contacto text not null default '', telefono text not null default '', correo text not null default '',
  usuario uuid unique references auth.users(id) on delete set null,
  llave text unique, codigo text, vence timestamptz, intentos smallint not null default 0,
  creado timestamptz not null default now());
alter table public.propiedades_internas add column if not exists desarrollador_id uuid references public.desarrolladores(id) on delete set null;
create table if not exists public.propiedad_cambios(
  id bigint generated always as identity primary key, propiedad_id text not null, quien uuid, rol text not null,
  cambios jsonb not null, creado timestamptz not null default now());
alter table public.desarrolladores enable row level security; alter table public.propiedad_cambios enable row level security;
create policy ver on public.desarrolladores for select to authenticated using ((select privado.es_dueno()) or usuario=(select auth.uid()));
create policy ver on public.propiedad_cambios for select to authenticated using ((select privado.es_dueno()));
revoke all on public.desarrolladores, public.propiedad_cambios from anon;

-- ¿El usuario que entra es un desarrollador?
create or replace function privado.mi_desarrollador() returns uuid language sql stable security definer set search_path to '' as $$
  select id from public.desarrolladores where usuario=(select auth.uid()) $$;
create or replace function public.soy_desarrollador() returns boolean language sql stable security definer set search_path to '' as $$
  select privado.mi_desarrollador() is not null $$;
grant execute on function public.soy_desarrollador() to authenticated;

-- Datos que faltan en una propiedad.
create or replace function privado.faltan(p public.propiedades) returns text[] language sql stable security definer set search_path to '' as $$
  select array_remove(array[
    case when coalesce(p.precio,0)<=0 and not coalesce(p.consultar,false) then 'Precio' end,
    case when p.tipo in ('Apartamento','Casa','Villa') and coalesce(p.habitaciones,0)=0 then 'Habitaciones' end,
    case when coalesce(p.tipo,'')<>'Solar' and coalesce(p.banos,0)=0 then 'Baños' end,
    case when coalesce(p.tipo,'')<>'Solar' and coalesce(p.parqueos,0)=0 then 'Parqueos' end,
    case when coalesce(p.metros,0)=0 then 'Metros' end,
    case when (select i.lat from public.propiedades_internas i where i.propiedad_id=p.id) is null then 'Ubicación en el mapa' end,
    case when coalesce(cardinality(p.fotos),0)<5 then 'Fotos (mínimo 5)' end,
    case when coalesce(cardinality(p.videos),0)=0 then 'Video' end,
    case when char_length(coalesce(p.descripcion,''))<80 then 'Descripción' end],null) $$;

-- Lista para el editor: el dueño de Soy Dueño ve todas; el desarrollador, solo las suyas.
create or replace function public.mis_desarrollos() returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare d uuid:=privado.mi_desarrollador(); du boolean:=privado.es_dueno();
begin
  if not du and d is null then raise exception 'Sin permiso.'; end if;
  return jsonb_build_object('dueno',du,'desarrollador',(select nombre from public.desarrolladores where id=d),
    'propiedades',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'titulo',p.titulo,'tipo',p.tipo,'zona',p.zona,'precio',p.precio,'estatus',p.estatus,
      'habitaciones',p.habitaciones,'banos',p.banos,'parqueos',p.parqueos,'metros',p.metros,'descripcion',p.descripcion,'fotos',p.fotos,'videos',p.videos,
      'beneficios',p.beneficios,'publicada',p.publicada,'consultar',p.consultar,'lat',i.lat,'lng',i.lng,'faltan',privado.faltan(p),
      'desarrollador',(select x.nombre from public.desarrolladores x where x.id=i.desarrollador_id)) order by p.titulo)
      from public.propiedades p join public.propiedades_internas i on i.propiedad_id=p.id
      where (p.estatus<>'Vendida' or du) and (du or i.desarrollador_id=d)),'[]'::jsonb));
end $$;
grant execute on function public.mis_desarrollos() to authenticated;

-- Guarda los cambios: se publican al momento, quedan registrados y, si los hizo el desarrollador, avisan al dueño.
create or replace function public.desarrollo_guardar(p_id text, p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare d uuid:=privado.mi_desarrollador(); du boolean:=privado.es_dueno(); o public.propiedades; n public.propiedades; i public.propiedades_internas; c jsonb:='{}'::jsonb; k text; b jsonb:='[]'::jsonb; x jsonb; ok_url text:='^https://(soydueno\.com/img/|iupuqxexefuypcypdpil\.supabase\.co/storage/v1/object/public/fotos/)[A-Za-z0-9_./-]{3,200}$'; num numeric;
begin
  select * into i from public.propiedades_internas where propiedad_id=p_id;
  if not found or not (du or (d is not null and i.desarrollador_id=d)) then raise exception 'Sin permiso.'; end if;
  select * into o from public.propiedades where id=p_id for update; n:=o;
  if p ? 'precio' then num:=nullif(p->>'precio','')::numeric; if num is null or num<=0 or num>999999999 then raise exception 'Revise el precio.'; end if; n.precio:=round(num,2); end if;
  if p ? 'estatus' then if p->>'estatus' not in ('Disponible','Reservada','Vendida') then raise exception 'Estado no válido.'; end if; n.estatus:=p->>'estatus'; end if;
  if p ? 'habitaciones' then n.habitaciones:=least(greatest(coalesce(nullif(p->>'habitaciones','')::int,0),0),30); end if;
  if p ? 'banos' then n.banos:=least(greatest(coalesce(nullif(p->>'banos','')::numeric,0),0),30); end if;
  if p ? 'parqueos' then n.parqueos:=least(greatest(coalesce(nullif(p->>'parqueos','')::int,0),0),30); end if;
  if p ? 'metros' then n.metros:=least(greatest(coalesce(nullif(p->>'metros','')::numeric,0),0),9999999); end if;
  if p ? 'descripcion' then n.descripcion:=left(btrim(coalesce(p->>'descripcion','')),1500); end if;
  if p ? 'fotos' then
    if jsonb_typeof(p->'fotos')<>'array' or jsonb_array_length(p->'fotos')>20 then raise exception 'Hasta 20 fotos.'; end if;
    if exists(select 1 from jsonb_array_elements_text(p->'fotos') v where v !~ ok_url) then raise exception 'Foto no válida.'; end if;
    n.fotos:=array(select v from jsonb_array_elements_text(p->'fotos') with ordinality t(v,ord) order by ord); end if;
  if p ? 'videos' then
    if jsonb_typeof(p->'videos')<>'array' or jsonb_array_length(p->'videos')>4 then raise exception 'Hasta 4 videos.'; end if;
    if exists(select 1 from jsonb_array_elements_text(p->'videos') v where v !~ ok_url) then raise exception 'Video no válido.'; end if;
    n.videos:=array(select v from jsonb_array_elements_text(p->'videos') with ordinality t(v,ord) order by ord); end if;
  if p ? 'beneficios' then
    if jsonb_typeof(p->'beneficios')<>'array' or jsonb_array_length(p->'beneficios')>5 then raise exception 'Hasta 5 beneficios.'; end if;
    for x in select * from jsonb_array_elements(p->'beneficios') loop
      if char_length(btrim(coalesce(x->>'t','')))<3 then continue; end if;
      if coalesce(x->>'hasta','')<>'' and (x->>'hasta') !~ '^20\d\d-\d\d-\d\d$' then raise exception 'Revise la fecha del beneficio.'; end if;
      b:=b||jsonb_build_array(jsonb_build_object('t',left(btrim(x->>'t'),140),'hasta',coalesce(x->>'hasta','')));
    end loop; n.beneficios:=b; end if;
  foreach k in array array['precio','estatus','habitaciones','banos','parqueos','metros','descripcion','fotos','videos','beneficios'] loop
    if (to_jsonb(o)->k) is distinct from (to_jsonb(n)->k) then c:=c||jsonb_build_object(k,jsonb_build_object('antes',to_jsonb(o)->k,'despues',to_jsonb(n)->k)); end if;
  end loop;
  if p ? 'lat' and p ? 'lng' then
    if nullif(p->>'lat','') is distinct from i.lat::text or nullif(p->>'lng','') is distinct from i.lng::text then c:=c||jsonb_build_object('ubicacion',jsonb_build_object('antes',null,'despues','Actualizada')); end if;
    perform privado.ubica(p_id,jsonb_build_object('lat',p->>'lat','lng',p->>'lng'));
  end if;
  if c='{}'::jsonb then return jsonb_build_object('ok',true,'cambios',0); end if;
  update public.propiedades set precio=n.precio,estatus=n.estatus,habitaciones=n.habitaciones,banos=n.banos,parqueos=n.parqueos,metros=n.metros,descripcion=n.descripcion,fotos=n.fotos,videos=n.videos,beneficios=n.beneficios,actualizado=now() where id=p_id;
  update public.propiedades_internas set doc=coalesce(doc,'{}'::jsonb)||jsonb_build_object('price',n.precio,'status',n.estatus,'beds',n.habitaciones,'baths',n.banos,'park',n.parqueos,'m2',n.metros,'desc',n.descripcion,'pics',to_jsonb(n.fotos),'vids',to_jsonb(n.videos)) where propiedad_id=p_id;
  insert into public.propiedad_cambios(propiedad_id,quien,rol,cambios) values(p_id,(select auth.uid()),case when du then 'dueno' else 'desarrollador' end,c);
  if not du then perform privado.avisar('duenos','Desarrollador actualizó una propiedad',(select nombre from public.desarrolladores where id=d)||' cambió '||o.titulo||': '||(select string_agg(case kk when 'banos' then 'baños' when 'estatus' then 'estado' when 'descripcion' then 'descripción' else kk end,', ') from jsonb_object_keys(c) kk)||'.'); end if;
  return jsonb_build_object('ok',true,'cambios',(select count(*) from jsonb_object_keys(c)));
end $$;
grant execute on function public.desarrollo_guardar(text,jsonb) to authenticated;

-- Panel: crear, invitar y asignar.
create or replace function public.desarrollador_guardar(p_id uuid, p_nombre text, p_contacto text, p_telefono text, p_correo text) returns uuid language plpgsql security definer set search_path to '' as $$
declare r uuid; t text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g');
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  if char_length(btrim(coalesce(p_nombre,''))) < 2 then raise exception 'Escriba el nombre del desarrollador.'; end if;
  if char_length(t)=10 then t:='1'||t; end if;
  if p_id is null then insert into public.desarrolladores(nombre,contacto,telefono,correo) values(btrim(p_nombre),btrim(coalesce(p_contacto,'')),t,lower(btrim(coalesce(p_correo,'')))) returning id into r;
  else update public.desarrolladores set nombre=btrim(p_nombre),contacto=btrim(coalesce(p_contacto,'')),telefono=t,correo=lower(btrim(coalesce(p_correo,''))) where id=p_id returning id into r; end if;
  return r;
end $$;
create or replace function public.desarrollador_invitar(p_id uuid) returns jsonb language plpgsql security definer set search_path to '' as $$
declare l text:=translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'); k text:=lpad((floor(random()*1000000))::int::text,6,'0');
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  update public.desarrolladores set llave=l,codigo=k,vence=now()+interval '7 days',intentos=0 where id=p_id;
  if not found then raise exception 'No existe.'; end if;
  return jsonb_build_object('llave',l,'codigo',k);
end $$;
create or replace function public.desarrollador_asignar(p_id uuid, p_props text[]) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  update public.propiedades_internas set desarrollador_id=null where desarrollador_id=p_id and not (propiedad_id=any(coalesce(p_props,'{}')));
  update public.propiedades_internas set desarrollador_id=p_id where propiedad_id=any(coalesce(p_props,'{}'));
end $$;
create or replace function public.desarrolladores_lista() returns jsonb language sql stable security definer set search_path to '' as $$
  select case when privado.es_dueno() then jsonb_build_object(
    'desarrolladores',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'nombre',d.nombre,'contacto',d.contacto,'telefono',d.telefono,'correo',d.correo,'cuenta',d.usuario is not null,'invitado',d.llave is not null and d.vence>now()) order by d.nombre) from public.desarrolladores d),'[]'::jsonb),
    'propiedades',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'titulo',p.titulo,'constructora',i.constructora,'desarrollador_id',i.desarrollador_id,'estatus',p.estatus,'publicada',p.publicada,'faltan',privado.faltan(p),'beneficios',p.beneficios) order by p.titulo) from public.propiedades p join public.propiedades_internas i on i.propiedad_id=p.id where p.estatus<>'Vendida'),'[]'::jsonb),
    'cambios',coalesce((select jsonb_agg(x order by x->>'creado' desc) from (select jsonb_build_object('propiedad',c.propiedad_id,'rol',c.rol,'cambios',c.cambios,'creado',c.creado) x from public.propiedad_cambios c order by c.creado desc limit 30) s),'[]'::jsonb)) end $$;
grant execute on function public.desarrollador_guardar(uuid,text,text,text,text), public.desarrollador_invitar(uuid), public.desarrollador_asignar(uuid,text[]), public.desarrolladores_lista() to authenticated;

-- Invitación: la usa la función del servidor (clave de servicio) al crear la cuenta.
create or replace function public.desarrollador_aceptar(p_llave text, p_codigo text, p_usuario uuid) returns text language plpgsql security definer set search_path to '' as $$
declare d public.desarrolladores;
begin
  select * into d from public.desarrolladores where llave=p_llave for update;
  if not found or d.vence<now() then return 'vencido'; end if;
  if d.intentos>=8 then return 'bloqueado'; end if;
  if d.codigo<>regexp_replace(coalesce(p_codigo,''),'[^0-9]','','g') then update public.desarrolladores set intentos=intentos+1 where id=d.id; return 'mal'; end if;
  if p_usuario is null then return 'ok'; end if;
  update public.desarrolladores set usuario=p_usuario,llave=null,codigo=null,vence=null,intentos=0 where id=d.id;
  return 'ok';
end $$;
revoke all on function public.desarrollador_aceptar(text,text,uuid) from public, anon, authenticated;
grant execute on function public.desarrollador_aceptar(text,text,uuid) to service_role;

-- Fotos y videos del desarrollador: solo en su carpeta.
drop policy if exists fotos_subir_desarrollador on storage.objects;
create policy fotos_subir_desarrollador on storage.objects for insert to authenticated with check (bucket_id='fotos' and name like 'dev/'||(select auth.uid())::text||'/%' and (select privado.mi_desarrollador()) is not null);

-- Avisos por correo también para estos títulos.
create or replace function privado.avisar(destino text, titulo text, cuerpo text) returns void language plpgsql security definer set search_path to '' as $f$
declare u record;
begin
  perform net.http_post(url:='https://iupuqxexefuypcypdpil.supabase.co/functions/v1/avisar',
    headers:=jsonb_build_object('Content-Type','application/json','x-aviso',(select valor from public.llaves where nombre='aviso')),
    body:=jsonb_build_object('destino',destino,'titulo',titulo,'cuerpo',cuerpo));
  if destino='duenos' and titulo in ('Solicitud de visita','Propietario desea vender','Nueva solicitud','Contrato firmado','Comprador perdido después de una visita','Propiedad vendida con compradores en proceso','Propiedad retirada con compradores en proceso','Propietario vendió a un comprador de Soy Dueño','Propietario informa una venta','Propietario pide que lo llamen','Propietario no terminó de publicar','Compradores con alerta para una propiedad','Desarrollador actualizó una propiedad') then
    for u in select x.email from auth.users x join public.equipo e on e.id=x.id where e.rol='dueno' and e.activo loop
      perform privado.correo('aviso',u.email::text,jsonb_build_object('titulo',titulo,'cuerpo',cuerpo),'aviso:'||gen_random_uuid());
    end loop;
  end if;
exception when others then null;
end $f$;

-- Vista pública: se agregan al final los beneficios vigentes (los vencidos no salen).
create or replace view public.catalogo with (security_invoker=true) as
 SELECT id, titulo AS title, tipo AS type, zona AS zone, uso AS use,
    (CASE WHEN consultar THEN NULL::numeric ELSE precio END)::numeric(14,2) AS price,
    habitaciones AS beds, banos AS baths, parqueos AS park, metros AS m2, alquiler AS rent, estatus AS status, estado, entrega, avance,
    descripcion AS "desc", amenidades AS amen, fotos, plan, unidades,
    ((jsonb_build_object('aut', autorizada, 'tit', titulo_revisado) ||
        CASE WHEN (estado = ANY (ARRAY['En construcción'::text, 'En planos'::text])) THEN jsonb_build_object('per', permisos) ELSE '{}'::jsonb END) ||
        CASE WHEN fideicomiso THEN '{"fid": true}'::jsonb ELSE '{}'::jsonb END) AS exp,
    provincia AS prov, ciudad AS city, sector, destacada AS star, creado AS at,
    COALESCE(fotos[1], ''::text) AS foto, cardinality(fotos) AS nf, videos, lat, lng,
    COALESCE((SELECT jsonb_agg(b) FROM jsonb_array_elements(beneficios) b
      WHERE COALESCE(b->>'hasta','')='' OR (b->>'hasta')::date >= (now() AT TIME ZONE 'America/Santo_Domingo')::date),'[]'::jsonb) AS ben
   FROM propiedades
  WHERE (publicada AND (autorizada OR consultar) AND (estatus <> 'Vendida'::text));
