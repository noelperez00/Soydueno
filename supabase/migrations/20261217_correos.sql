-- Correos automáticos: cola con reintentos, disparadores por escenario y ronda programada.
create table public.correos(
  id uuid primary key default gen_random_uuid(), plantilla text not null check(char_length(plantilla)<=30), para text not null check(char_length(para)<=120), datos jsonb not null default '{}', clave text not null unique,
  estado text not null default 'Pendiente' check(estado in ('Pendiente','Enviado','Fallido','Vencido')), intentos smallint not null default 0, turno timestamptz not null default now(), creado timestamptz not null default now(), enviado timestamptz, externo text, error text);
create index correos_turno on public.correos(turno) where estado='Pendiente'; create index correos_creado on public.correos(creado desc); create index correos_para on public.correos(para,creado);
create table public.correo_bajas(para text primary key, creado timestamptz not null default now());
alter table public.correos enable row level security; alter table public.correo_bajas enable row level security;
revoke all on public.correos,public.correo_bajas from anon,authenticated;
grant select(id,plantilla,para,estado,creado,enviado,error) on public.correos to authenticated;
create policy ver on public.correos for select to authenticated using ((select privado.es_dueno()));
alter table public.altas add column correo text not null default '' check(correo='' or correo ~ '^[^@[:space:]<>"]+@[^@[:space:]<>"]+[.][a-z]{2,}$' and char_length(correo)<=120);

create function privado.correo_ok(p text) returns text language sql immutable set search_path='' as $f$
  select case when lower(btrim(coalesce(p,''))) ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+([.][a-z0-9-]+)*[.][a-z]{2,}$' and char_length(btrim(p))<=120 then lower(btrim(p)) end $f$;
create function privado.correos_toca() returns void language plpgsql security definer set search_path='' as $f$
begin
  perform net.http_post(url:='https://iupuqxexefuypcypdpil.supabase.co/functions/v1/correos',headers:=jsonb_build_object('Content-Type','application/json','x-aviso',(select valor from public.llaves where nombre='aviso')),body:='{"accion":"procesar"}'::jsonb);
exception when others then null;
end $f$;
-- Pone un correo en la cola. La clave evita repetirlo. Un fallo del correo nunca impide guardar.
create function privado.correo(p_plantilla text,p_para text,p_datos jsonb,p_clave text) returns void language plpgsql security definer set search_path='' as $f$
declare e text:=privado.correo_ok(p_para);
begin
  if e is null then return; end if;
  if p_plantilla in ('cuenta','precio','visita_pedida','propuesta') and ((select count(*) from public.correos where para=e and creado>now()-interval '1 day' and plantilla in ('cuenta','precio','visita_pedida','propuesta'))>=4
     or (select count(*) from public.correos where creado>now()-interval '1 hour' and plantilla in ('cuenta','precio','visita_pedida','propuesta'))>=100) then return; end if;
  insert into public.correos(plantilla,para,datos,clave) values(p_plantilla,e,jsonb_strip_nulls(p_datos),p_clave) on conflict(clave) do nothing;
  if found then perform privado.correos_toca(); end if;
exception when others then null;
end $f$;

create function privado.prop_correo(p_id text) returns jsonb language sql stable security definer set search_path='' as $f$
  select jsonb_build_object('propiedad',jsonb_build_object('id',id,'titulo',titulo,'zona',zona||case when provincia in ('',ciudad) or ciudad='Santo Domingo' then '' else ', '||provincia end,'precio',case when consultar then null else precio end,
    'foto',case when fotos[1] ~ '(/fotos/[0-9a-f-]{36}|/img/riviera-golf/[0-9])[.]jpg$' then regexp_replace(fotos[1],'[.]jpg$','-m.jpg') else fotos[1] end)) from public.propiedades where id=p_id $f$;
create function privado.contrato_correo(c public.contratos) returns jsonb language sql stable security definer set search_path='' as $f$
  select jsonb_build_object('nombre',c.propietario,'llave',c.llave,'numero','SD-'||extract(year from c.creado at time zone 'UTC')||'-'||lpad(c.numero::text,4,'0'),'precio',c.precio,'comision',c.comision,'tipo',c.tipo,'dias',c.dias,'fin',c.fin,'firmado',(c.firmado at time zone 'America/Santo_Domingo')::date)
    ||coalesce(privado.prop_correo(c.propiedad_id),jsonb_build_object('propiedad',c.propiedad)) $f$;
create function privado.correo_dueno(c public.contratos) returns text language sql stable security definer set search_path='' as $f$
  select coalesce(privado.correo_ok(c.datos->>'correo'),(select privado.correo_ok(correo) from public.altas where contrato_id=c.id limit 1)) $f$;

-- Enlace y código del propietario.
create function privado.alta_correo_envia(a public.altas,p_que text) returns void language plpgsql security definer set search_path='' as $f$
begin
  if p_que='codigo' then perform privado.correo('codigo',a.correo,jsonb_build_object('nombre',a.nombre,'codigo',a.codigo),'codigo:'||a.id||':'||a.codigo||':'||to_char(now(),'YYYYMMDDHH24MI'));
  else perform privado.correo(p_que,a.correo,jsonb_build_object('nombre',a.nombre,'llave',a.llave,'comision',a.comision,'tipo',a.tipo,'dias',a.dias,'vence',(a.vence at time zone 'America/Santo_Domingo')::date)||coalesce(privado.prop_correo(a.propiedad_id),'{}'::jsonb),p_que||':'||a.id||case when p_que='enlace' then ':'||to_char(now(),'YYYYMMDDHH24MI') else '' end); end if;
end $f$;
create function public.alta_correo(p_id uuid,p_correo text,p_que text) returns void language plpgsql security definer set search_path='' as $f$
declare a public.altas;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  if p_que not in ('codigo','enlace') then raise exception 'Datos no válidos.'; end if;
  if privado.correo_ok(p_correo) is null then raise exception 'Revise el correo.'; end if;
  update public.altas set correo=privado.correo_ok(p_correo) where id=p_id returning * into a; if not found then raise exception 'El enlace no existe.'; end if;
  perform privado.alta_correo_envia(a,p_que);
end $f$;
create function public.alta_codigo_correo(p_llave text) returns text language plpgsql security definer set search_path='' as $f$
declare a public.altas; n int; u timestamptz;
begin
  select * into a from public.altas where llave=p_llave for update; if not found or a.correo='' or a.codigo='' then raise exception 'Pida su código a Soy Dueño por WhatsApp.'; end if;
  select count(*),max(creado) into n,u from public.correos where clave like 'codigo:'||a.id||':%' and creado>now()-interval '1 day';
  if u>now()-interval '1 minute' then raise exception 'Ya le enviamos el código. Espere un minuto para pedirlo otra vez.'; end if;
  if n>=6 then raise exception 'Pida su código a Soy Dueño por WhatsApp.'; end if;
  perform privado.alta_correo_envia(a,'codigo'); return 'ok';
end $f$;

create function privado.correo_contrato() returns trigger language plpgsql security definer set search_path='' as $f$
begin
  perform privado.correo(case new.estado when 'Firmado' then 'firmado' else 'terminado' end,privado.correo_dueno(new),privado.contrato_correo(new)||jsonb_build_object('publicada',coalesce((select publicada from public.propiedades where id=new.propiedad_id),false)),lower(new.estado)||':'||new.id);
  return null;
exception when others then return null;
end $f$;
create trigger correo_contrato after update of estado on public.contratos for each row when (new.estado in ('Firmado','Terminado') and old.estado is distinct from new.estado) execute function privado.correo_contrato();

create function privado.correo_propiedad() returns trigger language plpgsql security definer set search_path='' as $f$
declare c public.contratos; q text;
begin
  q:=case when new.estatus<>old.estatus and new.estatus in ('Reservada','Vendida') then lower(new.estatus) when new.publicada and not old.publicada then 'publicada' end; if q is null then return null; end if;
  select * into c from public.contratos where propiedad_id=new.id and estado='Firmado' and firmado<now() order by firmado desc limit 1; if not found then return null; end if;
  perform privado.correo(q,privado.correo_dueno(c),privado.contrato_correo(c),q||':'||c.id||':'||(now() at time zone 'America/Santo_Domingo')::date);
  return null;
exception when others then return null;
end $f$;
create trigger correo_propiedad after update of publicada,estatus on public.propiedades for each row execute function privado.correo_propiedad();

create function privado.correo_visita() returns trigger language plpgsql security definer set search_path='' as $f$
declare d jsonb:=new.doc; o jsonb:=case when tg_op='UPDATE' then old.doc else '{}'::jsonb end; cl jsonb; c public.contratos; b jsonb; s text:=d->>'status'; cambio boolean; k text; hoy text:=((now() at time zone 'America/Santo_Domingo')::date)::text;
begin
  cambio:=(d->>'d',d->>'h',d->>'mode') is distinct from (o->>'d',o->>'h',o->>'mode');
  if s is not distinct from o->>'status' and not (s='Programada' and cambio) then return null; end if;
  b:=privado.prop_correo(d->>'prop'); if b is null then return null; end if;
  b:=b||jsonb_build_object('dia',d->>'d','hora',d->>'h','modo',d->>'mode'); k:=new.id||':'||coalesce(d->>'d','')||coalesce(d->>'h','')||':'||s;
  select doc into cl from public.clientes where id=d->>'client';
  if s='Programada' then
    if d->>'d'<hoy then return null; end if;
    perform privado.correo(case when o->>'status'='Programada' then 'visita_cambio' else 'visita' end,cl->>'mail',b||jsonb_build_object('nombre',cl->>'name'),'visita:'||k);
    select * into c from public.contratos where propiedad_id=d->>'prop' and estado='Firmado' order by firmado desc limit 1;
    if found then perform privado.correo('visita_dueno',privado.correo_dueno(c),privado.contrato_correo(c)||b||jsonb_build_object('nombre',c.propietario),'dueno:'||k); end if;
  elsif s='Cancelada' and d->>'d'>=hoy then perform privado.correo('visita_cancelada',cl->>'mail',b||jsonb_build_object('nombre',cl->>'name'),'visita:'||k);
  elsif s='Realizada' then perform privado.correo('visita_gracias',cl->>'mail',b||jsonb_build_object('nombre',cl->>'name'),'visita:'||k); end if;
  return null;
exception when others then return null;
end $f$;
create trigger correo_visita after insert or update on public.visitas for each row execute function privado.correo_visita();

-- Solicitudes de la página. El correo es opcional.
create function privado.correo_solicitud() returns trigger language plpgsql security definer set search_path='' as $f$
declare d jsonb:=new.detalle; e text:=privado.correo_ok(new.detalle->>'Correo'); b jsonb:='{}'; i text; q text;
begin
  if e is null then return null; end if;
  if new.cliente_id is not null then update public.clientes set doc=doc||jsonb_build_object('mail',e) where id=new.cliente_id and coalesce(doc->>'mail','')=''; end if;
  select id into i from public.propiedades where titulo=d->>'Propiedad' and publicada order by creado desc limit 1; if i is not null then b:=privado.prop_correo(i); end if;
  q:=case when new.clase='Vender' then 'propuesta' when new.clase='Visita' and i is not null then 'visita_pedida' when d->>'Motivo' ilike '%precio%' and i is not null then 'precio' when d->>'Motivo' ilike 'Creó su cuenta%' then 'cuenta' end; if q is null then return null; end if;
  perform privado.correo(q,e,b||jsonb_build_object('nombre',new.nombre)||case q when 'propuesta' then jsonb_build_object('tipo',left(d->>'Tipo',30)) when 'visita_pedida' then jsonb_build_object('diaT',left(d->>'Día',12),'horaT',left(d->>'Hora',14),'modo',left(d->>'Visita',20)) else '{}'::jsonb end,'solicitud:'||new.id);
  return null;
exception when others then return null;
end $f$;
create trigger correo_solicitud after insert on public.solicitudes for each row execute function privado.correo_solicitud();

-- Los avisos importantes también llegan al correo de la administración.
create or replace function privado.avisar(destino text,titulo text,cuerpo text) returns void language plpgsql security definer set search_path='' as $f$
declare u record;
begin
  perform net.http_post(url:='https://iupuqxexefuypcypdpil.supabase.co/functions/v1/avisar',
    headers:=jsonb_build_object('Content-Type','application/json','x-aviso',(select valor from public.llaves where nombre='aviso')),
    body:=jsonb_build_object('destino',destino,'titulo',titulo,'cuerpo',cuerpo));
  if destino='duenos' and titulo in ('Solicitud de visita','Propietario desea vender','Nueva solicitud','Contrato firmado') then
    for u in select x.email from auth.users x join public.equipo e on e.id=x.id where e.rol='dueno' and e.activo loop
      perform privado.correo('aviso',u.email::text,jsonb_build_object('titulo',titulo,'cuerpo',cuerpo),'aviso:'||gen_random_uuid());
    end loop;
  end if;
exception when others then null; -- Un fallo del aviso nunca impide guardar.
end $f$;

-- El servidor toma los pendientes y anota el resultado.
create function public.correos_tomar(p_n int) returns setof public.correos language plpgsql security definer set search_path='' as $f$
begin
  update public.correos set estado='Vencido' where estado='Pendiente' and creado<now()-interval '24 hours';
  return query update public.correos c set intentos=c.intentos+1,turno=now()+make_interval(mins=>5*(c.intentos+1)) where c.id in (select x.id from public.correos x where x.estado='Pendiente' and x.turno<=now() order by (x.plantilla='codigo') desc,x.creado limit least(p_n,50) for update skip locked) returning c.*;
end $f$;
create function public.correo_resultado(p_id uuid,p_externo text,p_error text) returns void language sql security definer set search_path='' as $f$
  update public.correos set estado=case when p_error is null then 'Enviado' when intentos>=6 then 'Fallido' else 'Pendiente' end,enviado=case when p_error is null then now() end,externo=p_externo,error=left(p_error,200),datos=case when p_error is null then datos-'codigo'-'llave' else datos end where id=p_id $f$;
create function public.correo_baja(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $f$
declare e text;
begin
  select para into e from public.correos where id=p_id and plantilla='informe'; if e is null then return false; end if;
  insert into public.correo_bajas(para) values(e) on conflict do nothing; return true;
end $f$;

-- Cada diez minutos: recordatorios, vencimientos, informe del lunes y reintentos.
create function privado.correos_ronda() returns void language plpgsql security definer set search_path='' as $f$
declare t timestamp:=now() at time zone 'America/Santo_Domingo'; d date:=t::date; h int:=extract(hour from t); a public.altas; c public.contratos; v record; i jsonb;
begin
  if h between 9 and 18 then
    for a in select * from public.altas x where x.correo<>'' and x.creado<now()-interval '3 days' and x.vence>now()+interval '1 day' and not exists(select 1 from public.correos where clave='recordatorio:'||x.id) and (x.contrato_id is null or exists(select 1 from public.contratos k where k.id=x.contrato_id and k.estado in ('Enviado','Por firmar'))) loop perform privado.alta_correo_envia(a,'recordatorio'); end loop;
    for c in select * from public.contratos x where x.estado='Firmado' and x.fin between d+1 and d+7 and not exists(select 1 from public.correos where clave='por_vencer:'||x.id) loop perform privado.correo('por_vencer',privado.correo_dueno(c),privado.contrato_correo(c),'por_vencer:'||c.id); end loop;
    for v in select x.id,x.doc,k.doc cl from public.visitas x join public.clientes k on k.id=x.doc->>'client' where x.doc->>'status'='Programada' and x.doc->>'d'=(d+1)::text loop
      perform privado.correo('visita_manana',v.cl->>'mail',privado.prop_correo(v.doc->>'prop')||jsonb_build_object('nombre',v.cl->>'name','dia',v.doc->>'d','hora',v.doc->>'h','modo',v.doc->>'mode'),'manana:'||v.id||':'||(v.doc->>'d')||(v.doc->>'h')); end loop;
  end if;
  if extract(isodow from d)=1 and h between 9 and 12 then
    for c in select x.* from public.contratos x join public.propiedades p on p.id=x.propiedad_id where x.estado='Firmado' and x.fin>=d and p.publicada and p.estatus<>'Vendida' and x.firmado<now()-interval '3 days' loop
      if exists(select 1 from public.correo_bajas where para=privado.correo_dueno(c)) then continue; end if;
      i:=privado.informe_base(c.id); if i is null then continue; end if;
      perform privado.correo('informe',privado.correo_dueno(c),privado.contrato_correo(c)||jsonb_build_object('vistas',i->'vistas','vistas7',i->'vistas7','interesados7',i->'interesados7','clientes7',i->'clientes7','visitas7',i->'visitas7','proximas',jsonb_array_length(i->'proximas')),'informe:'||c.id||':'||d);
    end loop;
  end if;
  if exists(select 1 from public.correos where estado='Pendiente' and turno<=now()) then perform privado.correos_toca(); end if;
end $f$;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where (n.nspname='privado' and p.proname in ('correo_ok','correos_toca','correo','prop_correo','contrato_correo','correo_dueno','alta_correo_envia','correo_contrato','correo_propiedad','correo_visita','correo_solicitud','correos_ronda')) or (n.nspname='public' and p.proname in ('alta_correo','alta_codigo_correo','correos_tomar','correo_resultado','correo_baja')) loop
    execute 'revoke all on function '||f||' from public,anon,authenticated'; end loop; end $$;
grant execute on function public.alta_correo(uuid,text,text) to authenticated;
grant execute on function public.alta_codigo_correo(text),public.correos_tomar(int),public.correo_resultado(uuid,text,text),public.correo_baja(uuid) to service_role;
create extension if not exists pg_cron;
select cron.schedule('correos','*/10 * * * *','select privado.correos_ronda()');
