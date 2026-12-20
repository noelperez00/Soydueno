-- Vistas y guardadas por propiedad, historial de precio, etiquetas y búsquedas guardadas.

-- 1. Señal anónima de «guardada» (como la vista: sin aviso, con tope por sesión).
create or replace function public.registrar_interes(p_sesion text, p_clase text, p_propiedad text, p_origen text)
 returns void language plpgsql security definer set search_path to '' as $function$
declare t text; o text; n int; i text:='';
begin
  if p_sesion is null or p_sesion !~ '^[a-z0-9]{12,40}$' or p_clase is null or p_clase not in ('WhatsApp','Formulario','Propiedad','Vista','Guardada') then raise exception 'Señal no válida.'; end if;
  o:=case when p_origen in ('Instagram','Facebook','TikTok','Google','WhatsApp','YouTube') then p_origen else 'Directo' end;
  select x.id,x.titulo into i,t from public.propiedades x where x.id=p_propiedad and x.publicada; i:=coalesce(i,''); t:=coalesce(t,'');
  if p_clase in ('Propiedad','Vista','Guardada') and i='' then return; end if;
  perform pg_advisory_xact_lock(7302);
  if p_clase in ('Vista','Guardada') then if (select count(*) from public.interes where clase in ('Vista','Guardada') and creado>now()-interval '1 hour')>=3000 or (select count(*) from public.interes where sesion=p_sesion and clase=p_clase)>=60 then return; end if;
  elsif (select count(*) from public.interes where clase not in ('Vista','Guardada') and creado>now()-interval '1 hour')>=300 or (select count(*) from public.interes where sesion=p_sesion and clase not in ('Vista','Guardada'))>=20 then return; end if;
  insert into public.interes(sesion,clase,propiedad_id,propiedad,origen) values(p_sesion,p_clase,i,t,o) on conflict do nothing;
  get diagnostics n=row_count; if n=0 or p_clase in ('Vista','Guardada') then return; end if;
  if (select count(*) from public.interes where clase not in ('Vista','Guardada') and creado>now()-interval '1 hour')<=30 then
    perform privado.avisar('duenos',case p_clase when 'WhatsApp' then 'Le van a escribir por WhatsApp' when 'Formulario' then 'Están llenando una solicitud' else 'Interés en una propiedad' end,
      coalesce(nullif(t,''),'Página de inicio')||case when o='Directo' then '' else '. Viene de '||o end);
  end if;
end $function$;

-- 2. Historial de precio: un asiento por cada precio distinto. Solo se agrega, nunca se edita.
create table if not exists public.precios_historial(
  id bigserial primary key,
  propiedad_id text not null references public.propiedades(id) on delete cascade,
  precio numeric(14,2) not null check (precio>0),
  creado timestamptz not null default now());
create index if not exists precios_historial_prop_idx on public.precios_historial(propiedad_id,creado desc);
alter table public.precios_historial enable row level security;
revoke all on public.precios_historial from anon, authenticated;

create or replace function privado.precio_historial() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  if coalesce(new.precio,0)>0 and (tg_op='INSERT' or new.precio is distinct from old.precio) then
    insert into public.precios_historial(propiedad_id,precio) values(new.id,round(new.precio,2));
  end if;
  return new;
exception when others then return new; -- El historial nunca impide guardar la propiedad.
end $function$;
drop trigger if exists precio_historial on public.propiedades;
create trigger precio_historial after insert or update of precio on public.propiedades for each row execute function privado.precio_historial();

insert into public.precios_historial(propiedad_id,precio,creado)
select p.id,round(p.precio,2),p.creado from public.propiedades p
where coalesce(p.precio,0)>0 and not exists(select 1 from public.precios_historial h where h.propiedad_id=p.id);

-- 3. Búsquedas guardadas: los mismos avisos de cuota, ahora también por lugar, tipo, precio y habitaciones.
alter table public.cuota_alertas add column if not exists busqueda jsonb;
alter table public.cuota_alertas alter column cuota drop not null;

create or replace function public.guardar_busqueda(p_nombre text, p_telefono text, p_busqueda jsonb, p_cuota numeric, p_inicial numeric, p_inicial_monto numeric, p_plazo integer, p_moneda text, p_autoriza boolean)
 returns void language plpgsql security definer set search_path to '' as $function$
declare t text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); b jsonb:='{}'::jsonb; k text; v text;
begin
  if p_autoriza is not true then raise exception 'Falta la autorización de contacto.'; end if;
  if char_length(n) not between 2 and 80 then raise exception 'Nombre no válido.'; end if;
  if char_length(t)=10 then t:='1'||t; end if; if char_length(t) not between 11 and 15 then raise exception 'Teléfono no válido.'; end if;
  if p_cuota is not null and (p_cuota<=0 or p_cuota>1000000) then raise exception 'Cuota no válida.'; end if;
  foreach k in array array['prov','city','type','q'] loop
    v:=btrim(left(coalesce(p_busqueda->>k,''),60)); if v<>'' then b:=b||jsonb_build_object(k,v); end if;
  end loop;
  if coalesce(p_busqueda->>'max','') ~ '^\d{4,9}$' then b:=b||jsonb_build_object('max',(p_busqueda->>'max')::numeric); end if;
  if coalesce(p_busqueda->>'beds','') ~ '^[1-9]$' then b:=b||jsonb_build_object('beds',(p_busqueda->>'beds')::int); end if;
  if b='{}'::jsonb and p_cuota is null then raise exception 'Elija al menos un filtro.'; end if;
  perform pg_advisory_xact_lock(7306);
  if (select count(*) from public.cuota_alertas where telefono=t and creado>now()-interval '1 day')>=5 or (select count(*) from public.cuota_alertas where creado>now()-interval '1 hour')>=300 then return; end if;
  update public.cuota_alertas set activa=false where telefono=t and activa and propiedad_id is null and busqueda is not distinct from b and cuota is not distinct from round(p_cuota,2);
  insert into public.cuota_alertas(nombre,telefono,cuota,inicial,inicial_monto,plazo,moneda,propiedad_id,busqueda)
  values(upper(left(n,1))||substr(n,2),t,round(p_cuota,2),least(greatest(coalesce(p_inicial,20),0),90),greatest(coalesce(p_inicial_monto,0),0),least(greatest(coalesce(p_plazo,20),5),30),case when p_moneda='RD' then 'RD' else 'USD' end,null,nullif(b,'{}'::jsonb));
end $function$;
revoke all on function public.guardar_busqueda(text,text,jsonb,numeric,numeric,numeric,integer,text,boolean) from public;
grant execute on function public.guardar_busqueda(text,text,jsonb,numeric,numeric,numeric,integer,text,boolean) to anon, service_role;

create or replace function privado.sin_acento(x text) returns text language sql immutable set search_path to '' as $$ select translate(lower(coalesce(x,'')),'áéíóúüñ','aeiouun') $$;

create or replace function privado.cuota_revisa() returns trigger language plpgsql security definer set search_path to '' as $function$
declare t numeric; a public.cuota_alertas; i numeric; c numeric; m int:=0; b jsonb;
begin
  if not new.publicada or coalesce(new.precio,0)<=0 or coalesce(new.consultar,false) or coalesce(new.estatus,'')='Vendida' or coalesce(new.uso,'')='Alquiler' then return new; end if;
  if tg_op='UPDATE' and old.publicada and new.precio>=old.precio and old.estatus is not distinct from new.estatus then return new; end if;
  for a in select * from public.cuota_alertas x where x.activa and x.creado>now()-interval '180 days' and (x.propiedad_id is null or x.propiedad_id=new.id) loop
    b:=coalesce(a.busqueda,'{}'::jsonb);
    if (b ? 'prov' and b->>'prov' is distinct from new.provincia) or (b ? 'city' and b->>'city' is distinct from new.ciudad)
       or (b ? 'type' and b->>'type' is distinct from new.tipo) or (b ? 'max' and new.precio>(b->>'max')::numeric)
       or (b ? 'beds' and coalesce(new.habitaciones,0)<(b->>'beds')::int)
       or (b ? 'q' and position(privado.sin_acento(b->>'q') in privado.sin_acento(concat_ws(' ',new.titulo,new.sector,new.ciudad,new.provincia,new.zona,new.tipo)))=0) then continue; end if;
    t:=privado.tasa_ref(a.moneda);
    i:=case when a.inicial_monto>0 then least(a.inicial_monto,new.precio) else new.precio*a.inicial/100 end;
    c:=round(privado.cuota(new.precio-i,t,a.plazo*12),2);
    if a.cuota is null or c<=a.cuota+0.005 then
      insert into public.cuota_avisos(alerta_id,propiedad_id,cuota,tasa) values(a.id,new.id,c,t) on conflict do nothing;
      if found then m:=m+1; end if;
    end if;
  end loop;
  if m>0 then perform privado.avisar('duenos','Compradores con alerta para una propiedad',m||case when m=1 then ' comprador busca' else ' compradores buscan' end||' algo como '||new.titulo||'. Véalos en Avisos.'); end if;
  return new;
exception when others then return new; -- Revisar alertas nunca impide guardar la propiedad.
end $function$;

drop function if exists public.cuota_pendientes();
create function public.cuota_pendientes()
 returns table(alerta_id uuid, propiedad_id text, nombre text, telefono text, cuota_max numeric, cuota numeric, tasa numeric, inicial numeric, inicial_monto numeric, plazo smallint, moneda text, titulo text, sector text, ciudad text, precio numeric, creado timestamptz, busqueda jsonb)
 language sql stable security definer set search_path to '' as $function$
  select v.alerta_id,v.propiedad_id,a.nombre,a.telefono,a.cuota,v.cuota,v.tasa,a.inicial,a.inicial_monto,a.plazo,a.moneda,p.titulo,p.sector,p.ciudad,p.precio,v.creado,a.busqueda
  from public.cuota_avisos v join public.cuota_alertas a on a.id=v.alerta_id join public.propiedades p on p.id=v.propiedad_id
  where (select privado.es_dueno()) and v.avisado is null and p.publicada order by v.creado desc limit 300
$function$;
revoke all on function public.cuota_pendientes() from public, anon;
grant execute on function public.cuota_pendientes() to authenticated;

-- 4. Catálogo: etiquetas («Bajó US$X»), historial de precio y vistas (solo desde el umbral del panel).
create or replace view public.catalogo as
 SELECT id, titulo AS title, tipo AS type, zona AS zone, uso AS use,
    (CASE WHEN consultar THEN NULL::numeric ELSE precio END)::numeric(14,2) AS price,
    habitaciones AS beds, banos AS baths, parqueos AS park, metros AS m2, alquiler AS rent, estatus AS status, estado, entrega, avance,
    descripcion AS "desc", amenidades AS amen, fotos, plan, unidades,
    ((jsonb_build_object('aut', autorizada, 'tit', titulo_revisado) ||
        CASE WHEN (estado = ANY (ARRAY['En construcción'::text, 'En planos'::text])) THEN jsonb_build_object('per', permisos) ELSE '{}'::jsonb END) ||
        CASE WHEN fideicomiso THEN '{"fid": true}'::jsonb ELSE '{}'::jsonb END) AS exp,
    provincia AS prov, ciudad AS city, sector, destacada AS star, creado AS at,
    COALESCE(fotos[1], ''::text) AS foto, cardinality(fotos) AS nf, videos,
    COALESCE(lat, (SELECT z.lat FROM zonas z WHERE (z.ok AND (z.sector = propiedades.sector) AND (z.ciudad = propiedades.ciudad)))) AS lat,
    COALESCE(lng, (SELECT z.lng FROM zonas z WHERE (z.ok AND (z.sector = propiedades.sector) AND (z.ciudad = propiedades.ciudad)))) AS lng,
    COALESCE((SELECT jsonb_agg(b.value) FROM jsonb_array_elements(propiedades.beneficios) b(value)
          WHERE ((COALESCE((b.value ->> 'hasta'::text), ''::text) = ''::text) OR (((b.value ->> 'hasta'::text))::date >= ((now() AT TIME ZONE 'America/Santo_Domingo'::text))::date))), '[]'::jsonb) AS ben,
    CASE WHEN consultar THEN NULL::jsonb ELSE (SELECT CASE WHEN x.p0 > x.p1 AND x.c1 > now() - interval '30 days' THEN jsonb_build_object('m', x.p0 - x.p1, 'd', (x.c1 AT TIME ZONE 'America/Santo_Domingo')::date) END
       FROM (SELECT h.precio AS p1, h.creado AS c1, lead(h.precio) OVER (ORDER BY h.creado DESC, h.id DESC) AS p0, row_number() OVER (ORDER BY h.creado DESC, h.id DESC) AS rn
             FROM precios_historial h WHERE h.propiedad_id = propiedades.id) x WHERE x.rn = 1) END AS baj,
    CASE WHEN consultar THEN '[]'::jsonb ELSE COALESCE((SELECT jsonb_agg(jsonb_build_object('d', (h.creado AT TIME ZONE 'America/Santo_Domingo')::date, 'p', h.precio) ORDER BY h.creado DESC, h.id DESC)
       FROM (SELECT * FROM precios_historial y WHERE y.propiedad_id = propiedades.id ORDER BY y.creado DESC, y.id DESC LIMIT 12) h), '[]'::jsonb) END AS hist,
    (SELECT CASE WHEN v.n >= v.u AND v.n > 0 THEN jsonb_build_object('v', v.n, 'g', v.g) END FROM (
       SELECT count(DISTINCT i.sesion) FILTER (WHERE i.clase = 'Vista') AS n, count(DISTINCT i.sesion) FILTER (WHERE i.clase = 'Guardada') AS g,
              COALESCE((SELECT CASE WHEN a.doc->>'umbralVistas' ~ '^\d{1,6}$' THEN (a.doc->>'umbralVistas')::int END FROM ajustes_internos a WHERE a.id = 1), 50) AS u
       FROM interes i WHERE i.propiedad_id = propiedades.id AND i.clase IN ('Vista','Guardada') AND i.creado > now() - interval '7 days') v) AS pop
   FROM propiedades
  WHERE (publicada AND (autorizada OR consultar) AND (estatus <> 'Vendida'::text));
