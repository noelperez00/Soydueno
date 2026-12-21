-- Estadísticas limpias: no se cuentan las visitas del equipo (aunque entren en incógnito) ni de centros de datos.
-- La conexión del equipo se guarda solo como huella cifrada (SHA-256), nunca la IP.
create table if not exists privado.ips_equipo(h text primary key, visto timestamptz not null default now());
alter table privado.ips_equipo enable row level security;

create or replace function privado.huella_ip(p_ip text) returns text language sql immutable set search_path to '' as
$$ select case when coalesce(btrim(p_ip),'')='' then '' else encode(extensions.digest('soydueno-equipo:'||btrim(p_ip),'sha256'),'hex') end $$;

create or replace function privado.es_ip_equipo(p_ip text) returns boolean language sql stable security definer set search_path to '' as
$$ select exists(select 1 from privado.ips_equipo where h=privado.huella_ip(p_ip) and h<>'' and visto>now()-interval '30 days') $$;

create or replace function public.marcar_equipo(p_ip text) returns void language plpgsql security definer set search_path to '' as $$
declare h text:=privado.huella_ip(left(coalesce(p_ip,''),64));
begin
  if not privado.es_equipo() then raise exception 'Sin permiso.'; end if;
  if h='' then return; end if;
  insert into privado.ips_equipo(h,visto) values(h,now()) on conflict(h) do update set visto=now();
  delete from privado.ips_equipo where visto<now()-interval '30 days';
end $$;
revoke all on function public.marcar_equipo(text) from public, anon;
grant execute on function public.marcar_equipo(text) to authenticated;

-- Visitas e interés: se agrega la conexión (p_ip) para descartar al equipo y el origen «Compartido».
drop function if exists public.registrar_interes(text,text,text,text,text,text,text);
create or replace function public.registrar_interes(p_sesion text, p_clase text, p_propiedad text, p_origen text, p_ciudad text default '', p_region text default '', p_pais text default '', p_ip text default '')
 returns void language plpgsql security definer set search_path to '' as $function$
declare t text; o text; n int; i text:=''; c text:=nullif(btrim(left(coalesce(p_ciudad,''),60)),''); r text:=nullif(btrim(left(coalesce(p_region,''),60)),''); pa text:=nullif(upper(btrim(left(coalesce(p_pais,''),2))),'');
begin
  if p_sesion is null or p_sesion !~ '^[a-z0-9]{12,40}$' or p_clase is null or p_clase not in ('WhatsApp','Formulario','Propiedad','Vista','Guardada') then raise exception 'Señal no válida.'; end if;
  if privado.es_ip_equipo(p_ip) then return; end if;
  o:=case when p_origen in ('Instagram','Facebook','TikTok','Google','WhatsApp','YouTube','Compartido') then p_origen else 'Directo' end;
  select x.id,x.titulo into i,t from public.propiedades x where x.id=p_propiedad and x.publicada; i:=coalesce(i,''); t:=coalesce(t,'');
  if p_clase in ('Propiedad','Vista','Guardada') and i='' then return; end if;
  perform pg_advisory_xact_lock(7302);
  if p_clase in ('Vista','Guardada') then if (select count(*) from public.interes where clase in ('Vista','Guardada') and creado>now()-interval '1 hour')>=3000 or (select count(*) from public.interes where sesion=p_sesion and clase=p_clase)>=60 then return; end if;
  elsif (select count(*) from public.interes where clase not in ('Vista','Guardada') and creado>now()-interval '1 hour')>=300 or (select count(*) from public.interes where sesion=p_sesion and clase not in ('Vista','Guardada'))>=20 then return; end if;
  insert into public.interes(sesion,clase,propiedad_id,propiedad,origen,ciudad,region,pais) values(p_sesion,p_clase,i,t,o,c,r,pa) on conflict do nothing;
  get diagnostics n=row_count; if n=0 or p_clase in ('Vista','Guardada') then return; end if;
  if (select count(*) from public.interes where clase not in ('Vista','Guardada') and creado>now()-interval '1 hour')<=30 then
    perform privado.avisar('duenos',case p_clase when 'WhatsApp' then 'Le van a escribir por WhatsApp' when 'Formulario' then 'Están llenando una solicitud' else 'Interés en una propiedad' end,
      coalesce(nullif(t,''),'Página de inicio')||coalesce(' · desde '||c,'')||case when o='Directo' then '' else '. Viene de '||o end);
  end if;
end $function$;
grant execute on function public.registrar_interes(text,text,text,text,text,text,text,text) to anon, authenticated;

drop function if exists public.registrar_evento(text,text,text,jsonb,text);
create or replace function public.registrar_evento(p_sesion text, p_evento text, p_propiedad text, p_datos jsonb, p_origen text, p_ip text default '')
 returns void language plpgsql security definer set search_path to '' as $function$
declare d jsonb:='{}'::jsonb; k text; v jsonb; i text:='';
begin
  if p_sesion is null or p_sesion !~ '^[a-z0-9]{12,40}$' or p_evento not in ('cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado','propiedad_compartida','propiedades_comparadas') then raise exception 'Evento no válido.'; end if;
  if privado.es_ip_equipo(p_ip) then return; end if;
  for k,v in select * from jsonb_each(coalesce(p_datos,'{}'::jsonb)) loop
    if k in ('cuota','inicial','plazo','moneda','resultados','alquiler','tasa','motivo','lugar','medio','cantidad') and jsonb_typeof(v) in ('number','string') and length(v::text)<=40 then d:=d||jsonb_build_object(k,v); end if;
  end loop;
  select x.id into i from public.propiedades x where x.id=p_propiedad and x.publicada; i:=coalesce(i,'');
  perform pg_advisory_xact_lock(7303);
  if (select count(*) from public.eventos_web where creado>now()-interval '1 hour')>=20000
     or (select count(*) from public.eventos_web where sesion=p_sesion and creado>now()-interval '1 hour')>=120 then return; end if;
  insert into public.eventos_web(sesion,evento,propiedad_id,datos,origen)
  values(p_sesion,p_evento,i,d,case when p_origen in ('Instagram','Facebook','TikTok','Google','WhatsApp','YouTube','Compartido') then p_origen else 'Directo' end);
end $function$;
grant execute on function public.registrar_evento(text,text,text,jsonb,text,text) to anon, authenticated;

-- Corrección: las clases «Guardada» y el evento «propiedades_comparadas» ya se enviaban, pero la tabla los rechazaba.
alter table public.interes drop constraint if exists interes_clase_check;
alter table public.interes add constraint interes_clase_check check (clase in ('WhatsApp','Formulario','Propiedad','Vista','Guardada'));
alter table public.eventos_web drop constraint if exists eventos_web_evento_check;
alter table public.eventos_web add constraint eventos_web_evento_check check (evento in ('cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado','propiedad_compartida','propiedades_comparadas'));
