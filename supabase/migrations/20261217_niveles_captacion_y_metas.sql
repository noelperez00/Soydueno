-- Niveles, pago por captación, metas semanales y asesor de la semana.
alter table public.comisiones add column captador uuid references public.equipo(id) on delete set null, add column captador_nombre text not null default '',
  add column pct_captador numeric not null default 0 check(pct_captador between 0 and 100), add column monto_captador numeric not null default 0 check(monto_captador>=0), add column captador_pagada timestamptz,
  add constraint comisiones_captador_monto check(monto_captador=round(total*pct_captador/100,2)), add constraint comisiones_partes check(pct_asesor+pct_captador<=100);
alter table public.comisiones alter column monto_empresa set expression as (total-monto_asesor-monto_captador);
create index on public.comisiones(captador);

create function privado.cierres(p_asesor uuid) returns int language sql stable security definer set search_path='' as
$$ select count(*)::int from public.comisiones where asesor=p_asesor and cobrada>now()-interval '12 months' $$;
create function privado.bono(p_asesor uuid) returns numeric language sql stable security definer set search_path='' as
$$ select case when n>=10 then 10 when n>=4 then 5 else 0 end from (select privado.cierres(p_asesor) n) x $$;
create function privado.parte(p_propio boolean,p_asesor uuid) returns numeric language sql stable security definer set search_path='' as
$$ select least(100,privado.parte(p_propio)+privado.bono(p_asesor)) $$;
create function privado.parte_captador() returns numeric language sql stable security definer set search_path='' as
$$ select least(100,greatest(0,coalesce(nullif(doc->>'shareCap','')::numeric,10))) from public.ajustes_internos where id=1 $$;

create or replace function public.registrar_cobro(p_cliente text,p_precio numeric,p_pct numeric,p_parte numeric) returns jsonb language plpgsql security definer set search_path='' as $f$
declare c public.clientes; p public.propiedades; e public.equipo; z public.equipo; k public.comisiones; t numeric; q numeric; r numeric;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select * into c from public.clientes where id=p_cliente for update; if not found then raise exception 'Cliente no encontrado.'; end if;
  select * into p from public.propiedades where id=c.doc->>'prop'; if not found then raise exception 'Asigne primero la propiedad.'; end if;
  if exists(select 1 from public.comisiones where cliente_id=c.id) then raise exception 'Este cobro ya está registrado.'; end if;
  if p_precio is null or p_precio<=0 or p_pct is null or p_pct not between 0 and 100 or p_parte is null or p_parte not between 0 and 100 then raise exception 'Revise los montos.'; end if;
  select * into e from public.equipo where id=c.asesor;
  select x.* into z from public.equipo x join public.propiedades_internas i on i.doc->>'captador'=x.id::text where i.propiedad_id=p.id;
  q:=case when e.rol='vendedor' then round(p_parte,2) else 0 end;
  r:=case when z.rol='vendedor' then round(privado.parte_captador(),2) else 0 end;
  if q+r>100 then raise exception 'Las partes no pueden pasar del 100 %%.'; end if;
  t:=round(round(p_precio,2)*round(p_pct,2)/100,2);
  insert into public.comisiones(cliente_id,propiedad_id,cliente,propiedad,precio,pct,total,asesor,asesor_nombre,pct_asesor,monto_asesor,captador,captador_nombre,pct_captador,monto_captador)
  values(c.id,p.id,c.doc->>'name',p.titulo,round(p_precio,2),round(p_pct,2),t,e.id,coalesce(e.nombre,''),q,round(t*q/100,2),case when r>0 then z.id end,case when r>0 then z.nombre else '' end,r,round(t*r/100,2)) returning * into k;
  if q>0 then perform privado.avisar(e.id::text,'Venta cobrada',k.cliente||'. Su comisión: US$'||to_char(k.monto_asesor,'FM999,999,990.00')); end if;
  if r>0 then perform privado.avisar(z.id::text,'Captación vendida',k.propiedad||'. Su comisión: US$'||to_char(k.monto_captador,'FM999,999,990.00')); end if;
  return to_jsonb(k);
end $f$;

create function public.pagar_captador(p_id uuid) returns void language plpgsql security definer set search_path='' as $f$
declare k public.comisiones;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  update public.comisiones set captador_pagada=now() where id=p_id and captador_pagada is null and monto_captador>0 returning * into k;
  if not found then raise exception 'Esta comisión ya estaba pagada.'; end if;
  if k.captador is not null then perform privado.avisar(k.captador::text,'Comisión pagada',k.propiedad||'. US$'||to_char(k.monto_captador,'FM999,999,990.00')); end if;
end $f$;

create or replace function public.anular_cobro(p_id uuid) returns void language plpgsql security definer set search_path='' as $f$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  delete from public.comisiones where id=p_id and pagada is null and captador_pagada is null; if not found then raise exception 'No se puede anular una comisión pagada.'; end if;
end $f$;

create or replace function public.mis_comisiones() returns jsonb language plpgsql stable security definer set search_path='' as $f$
declare u uuid:=auth.uid();
begin
  if not privado.es_equipo() then raise exception 'Sin permiso.'; end if;
  return jsonb_build_object(
   'est',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'monto',round(round(p.precio*i.comision/100,2)*least(100,privado.parte(c.propio,u)+case when i.doc->>'captador'=u::text then privado.parte_captador() else 0 end)/100,2))) from public.clientes c join public.propiedades p on p.id=c.doc->>'prop' join public.propiedades_internas i on i.propiedad_id=p.id where c.asesor=u and not exists(select 1 from public.comisiones k where k.cliente_id=c.id)),'[]'::jsonb),
   'cob',coalesce((select jsonb_agg(x.j order by x.cobrada desc) from (
      select k.cobrada,jsonb_build_object('id',k.id,'cliente_id',k.cliente_id,'cliente',k.cliente,'propiedad',k.propiedad,'monto_asesor',k.monto_asesor,'cobrada',k.cobrada,'pagada',k.pagada) j from public.comisiones k where k.asesor=u and k.monto_asesor>0
      union all select k.cobrada,jsonb_build_object('id',k.id||':c','cliente_id',null,'cliente','Captación','propiedad',k.propiedad,'monto_asesor',k.monto_captador,'cobrada',k.cobrada,'pagada',k.captador_pagada) from public.comisiones k where k.captador=u and k.monto_captador>0) x),'[]'::jsonb));
end $f$;

-- Actividad de una persona entre dos fechas dominicanas. Cuenta un contacto por cliente y por día.
create function privado.actividad(p_id uuid,p_dueno boolean,p_de date,p_a date) returns jsonb language sql stable security definer set search_path='' as $f$
 with cl as(select c.* from public.clientes c where c.asesor=p_id or (p_dueno and c.asesor is null)),
 k as(select cl.id,((to_timestamp((l->>'at')::numeric/1000)) at time zone 'America/Santo_Domingo')::date d from cl cross join lateral jsonb_array_elements(case when jsonb_typeof(cl.doc->'log')='array' then cl.doc->'log' else '[]'::jsonb end) l where l->>'t' ~ ': (no respondió|respondió|objeción|comprará en otro lugar|no contactar)'
      union select 'k'||c.id,((to_timestamp((l->>'at')::numeric/1000)) at time zone 'America/Santo_Domingo')::date from public.captacion c cross join lateral jsonb_array_elements(case when jsonb_typeof(c.doc->'log')='array' then c.doc->'log' else '[]'::jsonb end) l where p_dueno and l->>'t' ~ '^(No contestó|Interesado|Lo pensará|No desea)'),
 n as(select (select count(*) from k where d>=p_de and d<p_a) contactos,
  case when p_dueno then (select count(*) from public.captacion where (creado at time zone 'America/Santo_Domingo')::date>=p_de and (creado at time zone 'America/Santo_Domingo')::date<p_a)
   else (select count(*) from cl where propio and (creado at time zone 'America/Santo_Domingo')::date>=p_de and (creado at time zone 'America/Santo_Domingo')::date<p_a) end nuevos,
  (select count(*) from public.visitas v join cl on cl.id=v.cliente_id where v.doc->>'status'='Realizada' and v.doc->>'d'>=p_de::text and v.doc->>'d'<p_a::text) visitas,
  (select count(*) from public.propiedades_internas i join public.propiedades p on p.id=i.propiedad_id where i.doc->>'captador'=p_id::text and p.autorizada and (p.creado at time zone 'America/Santo_Domingo')::date>=p_de and (p.creado at time zone 'America/Santo_Domingo')::date<p_a) captaciones,
  (select count(*) from public.comisiones c where c.asesor=p_id and (c.cobrada at time zone 'America/Santo_Domingo')::date>=p_de and (c.cobrada at time zone 'America/Santo_Domingo')::date<p_a) ventas)
 select to_jsonb(n)||jsonb_build_object('puntos',contactos+visitas*5+captaciones*10+ventas*25) from n $f$;

create function public.semana() returns jsonb language plpgsql stable security definer set search_path='' as $f$
declare u uuid:=auth.uid(); d boolean; a jsonb; l date:=date_trunc('week',now() at time zone 'America/Santo_Domingo')::date; n int;
begin
  if not privado.es_equipo() then raise exception 'Sin permiso.'; end if;
  d:=privado.es_dueno(); select doc into a from public.ajustes_internos where id=1;
  select count(*) into n from public.equipo where activo and rol='vendedor';
  return jsonb_build_object('lunes',l,'yo',privado.actividad(u,d,l,l+7),
   'metas',jsonb_build_object('contactos',coalesce((a->>'mCon')::int,25),'nuevos',coalesce((a->>'mNue')::int,5),'visitas',coalesce((a->>'mVis')::int,3)),
   'nivel',case when not d then jsonb_build_object('cierres',privado.cierres(u),'parte',privado.parte(false,u),'propio',privado.parte(true,u),'capta',privado.parte_captador()) end,
   'equipo',case when d or n>1 then coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'nombre',e.nombre,'cierres',privado.cierres(e.id),'s',privado.actividad(e.id,false,l,l+7),'p',privado.actividad(e.id,false,l-7,l)) order by e.nombre) from public.equipo e where e.activo and e.rol='vendedor'),'[]'::jsonb) else '[]'::jsonb end);
end $f$;

revoke all on function public.semana(),public.pagar_captador(uuid) from public,anon;
grant execute on function public.semana(),public.pagar_captador(uuid) to authenticated;
revoke all on function privado.cierres(uuid),privado.bono(uuid),privado.parte(boolean,uuid),privado.parte_captador(),privado.actividad(uuid,boolean,date,date) from public,anon,authenticated;
