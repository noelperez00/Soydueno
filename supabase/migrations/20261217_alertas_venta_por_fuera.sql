-- Alertas contra ventas por fuera. Solo las ve la administración.
create table public.alertas(id bigint generated always as identity primary key,clase text not null,titulo text not null,texto text not null,propiedad_id text not null default '',cliente_id text not null default '',quien uuid references public.equipo(id) on delete set null,detalle jsonb not null default '{}',creado timestamptz not null default now(),revisada timestamptz);
create index alertas_abiertas on public.alertas(creado desc) where revisada is null;
alter table public.alertas enable row level security;
revoke all on public.alertas from anon,authenticated; grant select,update(revisada) on public.alertas to authenticated;
create policy ver on public.alertas for select to authenticated using ((select privado.es_dueno()));
create policy revisar on public.alertas for update to authenticated using ((select privado.es_dueno())) with check ((select privado.es_dueno()));
alter publication supabase_realtime add table public.alertas;

create function privado.alerta(p_clase text,p_titulo text,p_texto text,p_prop text,p_cliente text,p_quien uuid,p_det jsonb default '{}') returns void language plpgsql security definer set search_path='' as $f$
begin
  if exists(select 1 from public.alertas where clase=p_clase and propiedad_id=coalesce(p_prop,'') and cliente_id=coalesce(p_cliente,'') and creado>now()-interval '1 day') then return; end if;
  insert into public.alertas(clase,titulo,texto,propiedad_id,cliente_id,quien,detalle) values(p_clase,p_titulo,left(p_texto,400),coalesce(p_prop,''),coalesce(p_cliente,''),p_quien,coalesce(p_det,'{}'));
  perform privado.avisar('duenos',p_titulo,left(p_texto,180));
exception when others then null;
end $f$;

-- 1. Un comprador que ya visitó se marca como perdido.
create function privado.alerta_cliente() returns trigger language plpgsql security definer set search_path='' as $f$
declare v jsonb; a text; p text;
begin
  if coalesce(old.doc->>'off','')<>'' or coalesce(new.doc->>'off','')='' or (select privado.es_dueno()) then return null; end if;
  select doc into v from public.visitas where cliente_id=new.id and doc->>'status'='Realizada' and doc->>'d'>=((now() at time zone 'America/Santo_Domingo')::date-60)::text order by doc->>'d' desc limit 1;
  if v is null then return null; end if;
  select nombre into a from public.equipo where id=new.asesor; select titulo into p from public.propiedades where id=coalesce(v->>'prop',new.doc->>'prop');
  perform privado.alerta('perdido','Comprador perdido después de una visita',coalesce(new.doc->>'name','Un comprador')||' visitó '||coalesce(p,'una propiedad')||' el '||to_char((v->>'d')::date,'DD/MM')||' y '||coalesce(a,'el asesor')||' lo marcó: '||lower(new.doc->>'off')||'. Llámelo y confirme.',coalesce(v->>'prop',new.doc->>'prop',''),new.id,new.asesor);
  return null;
exception when others then return null;
end $f$;
create trigger alerta after update of doc on public.clientes for each row execute function privado.alerta_cliente();

-- 2. Una propiedad se vende o se retira mientras había compradores de un asesor.
create function privado.alerta_propiedad() returns trigger language plpgsql security definer set search_path='' as $f$
declare n int; q text; s text;
begin
  if not ((new.estatus='Vendida' and old.estatus<>'Vendida') or (old.publicada and not new.publicada)) then return null; end if;
  if new.estatus='Vendida' and exists(select 1 from public.comisiones where propiedad_id=new.id) then return null; end if;
  select count(*),string_agg(distinct e.nombre,', ') into n,q from public.clientes c join public.equipo e on e.id=c.asesor and e.rol='vendedor'
   where c.doc->>'prop'=new.id and (coalesce(c.doc->>'off','')='' or coalesce(c.actualizado,c.creado)>now()-interval '90 days');
  if n=0 then return null; end if;
  s:=case when new.estatus='Vendida' then 'Se marcó como vendida sin un cobro registrado.' else 'Se retiró del catálogo.' end;
  perform privado.alerta('propiedad',case when new.estatus='Vendida' then 'Propiedad vendida con compradores en proceso' else 'Propiedad retirada con compradores en proceso' end,
    new.titulo||'. '||s||' Tenía '||n||case when n=1 then ' comprador' else ' compradores' end||' de '||q||'. Confirme con el propietario a quién se vendió.',new.id,'',null);
  return null;
exception when others then return null;
end $f$;
create trigger alerta after update of estatus,publicada on public.propiedades for each row execute function privado.alerta_propiedad();

-- 3. El propietario informa a quién vendió. Se compara con los compradores que Soy Dueño trabajó.
create function public.propietario_vendio(p_contrato uuid,p_nombre text,p_telefono text,p_precio numeric) returns void language plpgsql security definer set search_path='' as $f$
declare c public.contratos; t text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=initcap(btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g'))); m record; x text;
begin
  select * into c from public.contratos where id=p_contrato and estado in ('Firmado','Terminado'); if not found then raise exception 'Este contrato no está vigente.'; end if;
  if char_length(n) not between 3 and 80 then raise exception 'Escriba el nombre del comprador.'; end if;
  if char_length(t)=10 then t:='1'||t; end if;
  if exists(select 1 from public.alertas where clase='vendio' and propiedad_id=c.propiedad_id and creado>now()-interval '1 day') then raise exception 'Ya recibimos este aviso.'; end if;
  select cl.id,cl.doc->>'name' nm,e.nombre ase,e.rol into m from public.clientes cl left join public.equipo e on e.id=cl.asesor
   where (t<>'' and cl.telefono=t) or (cl.doc->>'prop'=c.propiedad_id and lower(cl.doc->>'name')=lower(n)) order by (cl.telefono=t) desc limit 1;
  if found then x:=' Coincide con '||m.nm||case when m.ase is not null then ', comprador de '||m.ase else '' end||'. La comisión le corresponde a Soy Dueño.'; else x:=' No coincide con ningún comprador registrado.'; end if;
  perform privado.alerta('vendio',case when m.id is not null then 'Propietario vendió a un comprador de Soy Dueño' else 'Propietario informa una venta' end,
    c.propietario||' vendió '||coalesce(c.propiedad->>'titulo','su propiedad')||' a '||n||coalesce(', '||nullif(p_telefono,''),'')||case when p_precio>0 then ', por US$'||to_char(p_precio,'FM999,999,999') else '' end||'.'||x,c.propiedad_id,coalesce(m.id,''),null,jsonb_build_object('nombre',n,'telefono',t,'precio',p_precio));
  insert into public.contrato_eventos(contrato_id,hecho) values(c.id,'El propietario informó que vendió a '||n||'.');
end $f$;
revoke all on function public.propietario_vendio(uuid,text,text,numeric) from public,anon,authenticated; grant execute on function public.propietario_vendio(uuid,text,text,numeric) to service_role;
revoke all on function privado.alerta(text,text,text,text,text,uuid,jsonb),privado.alerta_cliente(),privado.alerta_propiedad() from public,anon,authenticated;
do $$ declare d text; n text; begin d:=pg_get_functiondef('privado.avisar(text,text,text)'::regprocedure); n:=replace(d,$a$'Nueva solicitud','Contrato firmado')$a$,$a$'Nueva solicitud','Contrato firmado','Comprador perdido después de una visita','Propiedad vendida con compradores en proceso','Propiedad retirada con compradores en proceso','Propietario vendió a un comprador de Soy Dueño','Propietario informa una venta')$a$); if n=d then raise exception 'avisar'; end if; execute n; end $$;
