-- Cuentas de clientes (compradores y propietarios) con correo y contraseña.
-- Cada cliente solo ve y cambia su propia cuenta. El equipo sigue en la tabla equipo.
create table if not exists public.cuentas(
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null default '', telefono text not null default '', correo text not null default '',
  guardadas text[] not null default '{}', precios text[] not null default '{}',
  creado timestamptz not null default now(), actualizado timestamptz not null default now());
alter table public.cuentas enable row level security;
revoke all on public.cuentas from anon, authenticated;
grant select on public.cuentas to authenticated;
grant update (guardadas, precios) on public.cuentas to authenticated;
drop policy if exists propia_ver on public.cuentas;
drop policy if exists propia_cambiar on public.cuentas;
drop policy if exists dueno_ver on public.cuentas;
create policy propia_ver on public.cuentas for select to authenticated using (id = (select auth.uid()));
create policy propia_cambiar on public.cuentas for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy dueno_ver on public.cuentas for select to authenticated using ((select privado.es_dueno()));
create unique index if not exists cuentas_correo on public.cuentas (lower(correo)) where correo <> '';

-- El propietario queda unido a su cuenta.
alter table public.altas add column if not exists usuario uuid references auth.users(id) on delete set null;
create index if not exists altas_usuario on public.altas(usuario);

-- Códigos para cambiar la contraseña olvidada (6 números, 20 minutos, 5 intentos). Solo el servidor los usa.
create table if not exists public.reinicios(
  correo text primary key, huella text not null, vence timestamptz not null, intentos smallint not null default 0, pedidos smallint not null default 1, creado timestamptz not null default now());
alter table public.reinicios enable row level security;
revoke all on public.reinicios from anon, authenticated;

create or replace function public.clave_olvido(p_correo text) returns void language plpgsql security definer set search_path to '' as $$
declare e text:=lower(btrim(coalesce(p_correo,''))); c public.cuentas; k text; r public.reinicios;
begin
  select * into c from public.cuentas where lower(correo)=e; if not found then return; end if;
  select * into r from public.reinicios where correo=e;
  if found and r.creado>now()-interval '1 hour' and r.pedidos>=3 then return; end if;
  k:=lpad((('x'||encode(extensions.gen_random_bytes(4),'hex'))::bit(32)::bigint % 1000000)::text,6,'0');
  insert into public.reinicios(correo,huella,vence) values(e,encode(extensions.digest(e||':'||k,'sha256'),'hex'),now()+interval '20 minutes')
  on conflict(correo) do update set huella=excluded.huella,vence=excluded.vence,intentos=0,
    pedidos=case when public.reinicios.creado>now()-interval '1 hour' then public.reinicios.pedidos+1 else 1 end,
    creado=case when public.reinicios.creado>now()-interval '1 hour' then public.reinicios.creado else now() end;
  perform privado.correo('clave',e,jsonb_build_object('nombre',split_part(c.nombre,' ',1),'codigo',k),'clave:'||e||':'||k);
end $$;

create or replace function public.clave_verifica(p_correo text, p_codigo text) returns uuid language plpgsql security definer set search_path to '' as $$
declare e text:=lower(btrim(coalesce(p_correo,''))); r public.reinicios; u uuid;
begin
  select * into r from public.reinicios where correo=e for update; if not found or r.vence<now() or r.intentos>=5 then return null; end if;
  if r.huella<>encode(extensions.digest(e||':'||regexp_replace(coalesce(p_codigo,''),'\D','','g'),'sha256'),'hex') then
    update public.reinicios set intentos=intentos+1 where correo=e; return null; end if;
  delete from public.reinicios where correo=e;
  select id into u from public.cuentas where lower(correo)=e; return u;
end $$;

-- Datos de la cuenta que crea el servidor (registro o invitación del propietario).
create or replace function public.cuenta_guardar(p_id uuid, p_nombre text, p_telefono text, p_correo text, p_alta uuid default null) returns void language plpgsql security definer set search_path to '' as $$
begin
  insert into public.cuentas(id,nombre,telefono,correo) values(p_id,initcap(btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'))),(select case when char_length(x)=10 then '1'||x else x end from (select regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g') x) t),lower(btrim(p_correo)))
  on conflict(id) do update set nombre=case when public.cuentas.nombre='' then excluded.nombre else public.cuentas.nombre end,
    telefono=case when public.cuentas.telefono='' then excluded.telefono else public.cuentas.telefono end, actualizado=now();
  if p_alta is not null then update public.altas set usuario=p_id, correo=case when coalesce(correo,'')='' then lower(btrim(p_correo)) else correo end where id=p_alta; end if;
end $$;

-- Propiedades del propietario con sesión: el enlace personal de cada una.
create or replace function public.mis_propiedades() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('llave',a.llave,'codigo',a.codigo,'titulo',coalesce(nullif(p.titulo,''),'Propiedad'),'lugar',coalesce(nullif(p.sector,''),p.ciudad,''),'foto',coalesce(p.fotos[1],''),
    'estado',coalesce(c.estado,case when a.vence<now() then 'Vencido' else 'Por firmar' end)) order by a.creado desc),'[]'::jsonb)
  from public.altas a left join public.propiedades p on p.id=a.propiedad_id left join public.contratos c on c.id=a.contrato_id
  where a.usuario=(select auth.uid()) and (a.contrato_id is not null or a.vence>now());
$$;

revoke all on function public.clave_olvido(text), public.clave_verifica(text,text), public.cuenta_guardar(uuid,text,text,text,uuid), public.mis_propiedades() from public, anon, authenticated;
grant execute on function public.clave_olvido(text), public.clave_verifica(text,text), public.cuenta_guardar(uuid,text,text,text,uuid) to service_role;
grant execute on function public.mis_propiedades() to authenticated;

-- Busca si un correo ya tiene usuario (solo el servidor).
create or replace function public.usuario_por_correo(p_correo text) returns uuid language sql stable security definer set search_path to '' as $$
  select id from auth.users where lower(email)=lower(btrim(p_correo)) limit 1;
$$;
revoke all on function public.usuario_por_correo(text) from public, anon, authenticated;
grant execute on function public.usuario_por_correo(text) to service_role;
