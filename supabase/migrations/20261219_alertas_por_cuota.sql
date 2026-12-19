-- Alertas de compradores por cuota: se guardan con números y, al publicarse o bajar de precio una propiedad que entra
-- en la cuota, el equipo recibe un aviso y la lista para escribirles por WhatsApp.
create table if not exists public.cuota_alertas(
  id uuid primary key default gen_random_uuid(),
  nombre text not null, telefono text not null,
  cuota numeric(12,2) not null check (cuota>0),
  inicial numeric(5,2) not null default 20 check (inicial between 0 and 90),
  inicial_monto numeric(14,2) not null default 0 check (inicial_monto>=0),
  plazo smallint not null default 20 check (plazo between 5 and 30),
  moneda text not null default 'USD' check (moneda in ('USD','RD')),
  propiedad_id text, activa boolean not null default true, creado timestamptz not null default now());
create table if not exists public.cuota_avisos(
  alerta_id uuid not null references public.cuota_alertas(id) on delete cascade,
  propiedad_id text not null references public.propiedades(id) on delete cascade,
  cuota numeric(12,2) not null, tasa numeric(6,2) not null, creado timestamptz not null default now(), avisado timestamptz,
  primary key(alerta_id,propiedad_id));
alter table public.cuota_alertas enable row level security; alter table public.cuota_avisos enable row level security;
create policy ver on public.cuota_alertas for select to authenticated using ((select privado.es_dueno()));
create policy cambiar on public.cuota_alertas for update to authenticated using ((select privado.es_dueno()));
create policy ver on public.cuota_avisos for select to authenticated using ((select privado.es_dueno()));
create policy cambiar on public.cuota_avisos for update to authenticated using ((select privado.es_dueno()));
revoke all on public.cuota_alertas, public.cuota_avisos from anon;

-- La misma tasa que muestra la página: promedio ponderado por deuda de la Superintendencia de Bancos.
create or replace function privado.tasa_ref() returns numeric language sql stable security definer set search_path to '' as $$
  select coalesce((select round(sum(tasa*deuda)/nullif(sum(deuda),0),2) from public.tasas_bancos where moneda='TODAS'),11.40)
$$;
-- Cuota = K·r / (1 − (1 + r)^−n), con r = tasa anual / 12 y n = meses. Igual que la página.
create or replace function privado.cuota(k numeric, t numeric, n integer) returns numeric language sql immutable set search_path to '' as $$
  select case when k<=0 then 0 when t<=0 then k/n else k*(t/1200)/(1-power(1+t/1200,-n)) end
$$;

-- La página guarda la alerta. Límite: 5 por teléfono al día y 300 por hora en total.
create or replace function public.guardar_cuota(p_nombre text, p_telefono text, p_cuota numeric, p_inicial numeric, p_inicial_monto numeric, p_plazo integer, p_moneda text, p_propiedad text, p_autoriza boolean) returns void language plpgsql security definer set search_path to '' as $$
declare t text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); pr text;
begin
  if p_autoriza is not true then raise exception 'Falta la autorización de contacto.'; end if;
  if char_length(n) not between 2 and 80 then raise exception 'Nombre no válido.'; end if;
  if char_length(t)=10 then t:='1'||t; end if; if char_length(t) not between 11 and 15 then raise exception 'Teléfono no válido.'; end if;
  if p_cuota is null or p_cuota<=0 or p_cuota>1000000 then raise exception 'Cuota no válida.'; end if;
  select x.id into pr from public.propiedades x where x.id=p_propiedad and x.publicada;
  perform pg_advisory_xact_lock(7306);
  if (select count(*) from public.cuota_alertas where telefono=t and creado>now()-interval '1 day')>=5 or (select count(*) from public.cuota_alertas where creado>now()-interval '1 hour')>=300 then return; end if;
  update public.cuota_alertas set activa=false where telefono=t and activa and propiedad_id is not distinct from pr;
  insert into public.cuota_alertas(nombre,telefono,cuota,inicial,inicial_monto,plazo,moneda,propiedad_id)
  values(upper(left(n,1))||substr(n,2),t,round(p_cuota,2),least(greatest(coalesce(p_inicial,20),0),90),greatest(coalesce(p_inicial_monto,0),0),least(greatest(coalesce(p_plazo,20),5),30),case when p_moneda='RD' then 'RD' else 'USD' end,pr);
end $$;
revoke all on function public.guardar_cuota(text,text,numeric,numeric,numeric,integer,text,text,boolean) from public, authenticated;
grant execute on function public.guardar_cuota(text,text,numeric,numeric,numeric,integer,text,text,boolean) to anon, service_role;

-- Al publicarse una propiedad o bajar su precio: busca las alertas en las que ahora entra y avisa al equipo una sola vez.
create or replace function privado.cuota_revisa() returns trigger language plpgsql security definer set search_path to '' as $$
declare t numeric; a public.cuota_alertas; i numeric; c numeric; m int:=0;
begin
  if not new.publicada or coalesce(new.precio,0)<=0 or coalesce(new.consultar,false) or coalesce(new.estatus,'')='Vendida' or coalesce(new.uso,'')='Alquiler' then return new; end if;
  if tg_op='UPDATE' and old.publicada and new.precio>=old.precio and old.estatus is not distinct from new.estatus then return new; end if;
  t:=privado.tasa_ref();
  for a in select * from public.cuota_alertas x where x.activa and x.creado>now()-interval '180 days' and (x.propiedad_id is null or x.propiedad_id=new.id) loop
    i:=case when a.inicial_monto>0 then least(a.inicial_monto,new.precio) else new.precio*a.inicial/100 end;
    c:=round(privado.cuota(new.precio-i,t,a.plazo*12),2);
    if c<=a.cuota+0.005 then
      insert into public.cuota_avisos(alerta_id,propiedad_id,cuota,tasa) values(a.id,new.id,c,t) on conflict do nothing;
      if found then m:=m+1; end if;
    end if;
  end loop;
  if m>0 then perform privado.avisar('duenos','Compradores con alerta para una propiedad',m||case when m=1 then ' comprador entra' else ' compradores entran' end||' en la cuota de '||new.titulo||'. Véalos en Avisos.'); end if;
  return new;
exception when others then return new; -- Revisar alertas nunca impide guardar la propiedad.
end $$;
drop trigger if exists cuota_revisa on public.propiedades;
create trigger cuota_revisa after insert or update of precio, publicada, estatus on public.propiedades for each row execute function privado.cuota_revisa();

-- Panel: lista de avisos pendientes.
create or replace function public.cuota_pendientes() returns table(alerta_id uuid, propiedad_id text, nombre text, telefono text, cuota_max numeric, cuota numeric, tasa numeric, inicial numeric, inicial_monto numeric, plazo smallint, moneda text, titulo text, sector text, ciudad text, precio numeric, creado timestamptz)
language sql stable security definer set search_path to '' as $$
  select v.alerta_id,v.propiedad_id,a.nombre,a.telefono,a.cuota,v.cuota,v.tasa,a.inicial,a.inicial_monto,a.plazo,a.moneda,p.titulo,p.sector,p.ciudad,p.precio,v.creado
  from public.cuota_avisos v join public.cuota_alertas a on a.id=v.alerta_id join public.propiedades p on p.id=v.propiedad_id
  where (select privado.es_dueno()) and v.avisado is null and p.publicada order by v.creado desc limit 300
$$;
create or replace function public.cuota_avisado(p_alerta uuid, p_propiedad text) returns void language sql security definer set search_path to '' as $$
  update public.cuota_avisos set avisado=now() where (select privado.es_dueno()) and alerta_id=p_alerta and propiedad_id=p_propiedad
$$;
revoke all on function public.cuota_pendientes(), public.cuota_avisado(uuid,text) from public, anon;
grant execute on function public.cuota_pendientes(), public.cuota_avisado(uuid,text) to authenticated;

-- Avisos que también llegan por correo a los dueños de la empresa.
create or replace function privado.avisar(destino text, titulo text, cuerpo text) returns void language plpgsql security definer set search_path to '' as $f$
declare u record;
begin
  perform net.http_post(url:='https://iupuqxexefuypcypdpil.supabase.co/functions/v1/avisar',
    headers:=jsonb_build_object('Content-Type','application/json','x-aviso',(select valor from public.llaves where nombre='aviso')),
    body:=jsonb_build_object('destino',destino,'titulo',titulo,'cuerpo',cuerpo));
  if destino='duenos' and titulo in ('Solicitud de visita','Propietario desea vender','Nueva solicitud','Contrato firmado','Comprador perdido después de una visita','Propiedad vendida con compradores en proceso','Propiedad retirada con compradores en proceso','Propietario vendió a un comprador de Soy Dueño','Propietario informa una venta','Propietario pide que lo llamen','Propietario no terminó de publicar','Compradores con alerta para una propiedad') then
    for u in select x.email from auth.users x join public.equipo e on e.id=x.id where e.rol='dueno' and e.activo loop
      perform privado.correo('aviso',u.email::text,jsonb_build_object('titulo',titulo,'cuerpo',cuerpo),'aviso:'||gen_random_uuid());
    end loop;
  end if;
exception when others then null; -- Un fallo del aviso nunca impide guardar.
end $f$;
