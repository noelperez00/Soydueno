-- Historial de lo que pasa en el panel, estadísticas y traspaso de clientes. Solo los ve la administración.
create table public.movimientos(id bigint generated always as identity primary key,quien uuid references public.equipo(id) on delete set null,nombre text not null,hecho text not null,sobre text not null default '',clase text not null,ref text not null default '',creado timestamptz not null default now());
create index movimientos_creado on public.movimientos(creado desc); create index movimientos_quien on public.movimientos(quien,creado desc);
alter table public.movimientos enable row level security;
revoke all on public.movimientos from anon,authenticated; grant select on public.movimientos to authenticated;
create policy ver on public.movimientos for select to authenticated using ((select privado.es_dueno()));

create function privado.anota(p_hecho text,p_sobre text,p_clase text,p_ref text,p_nombre text default null) returns void language plpgsql security definer set search_path='' as $f$
declare n text; u uuid:=auth.uid();
begin
  select nombre into n from public.equipo where id=u; if n is null then u:=null; end if;
  insert into public.movimientos(quien,nombre,hecho,sobre,clase,ref) values(u,coalesce(n,p_nombre,'Sistema'),p_hecho,left(coalesce(p_sobre,''),160),p_clase,coalesce(p_ref,''));
exception when others then null; -- el historial nunca detiene el trabajo
end $f$;

create function privado.mov() returns trigger language plpgsql security definer set search_path='' as $f$
declare o jsonb:=case when tg_op<>'INSERT' then to_jsonb(old) else '{}' end; n jsonb:=case when tg_op<>'DELETE' then to_jsonb(new) else '{}' end; s text; q text;
begin
  if tg_table_name='clientes' then s:=coalesce(n->'doc'->>'name',o->'doc'->>'name');
    if tg_op='INSERT' then perform privado.anota('Registró un cliente',s,'Cliente',n->>'id');
    elsif tg_op='DELETE' then perform privado.anota('Eliminó un cliente',s,'Cliente',o->>'id');
    else
      if n->>'asesor' is distinct from o->>'asesor' and coalesce(current_setting('soydueno.masivo',true),'')<>'1' then select nombre into q from public.equipo where id=(n->>'asesor')::uuid; perform privado.anota(case when q is null then 'Dejó sin asesor al cliente' else 'Asignó a '||q||' el cliente' end,s,'Cliente',n->>'id'); end if;
      if coalesce(n->'doc'->>'off','')<>coalesce(o->'doc'->>'off','') then perform privado.anota(case when coalesce(n->'doc'->>'off','')='' then 'Reactivó al cliente' else 'Cerró el seguimiento: '||lower(n->'doc'->>'off') end,s,'Cliente',n->>'id');
      elsif n->'doc'->>'stage' is distinct from o->'doc'->>'stage' then perform privado.anota('Cambió la etapa a '||lower(n->'doc'->>'stage'),s,'Cliente',n->>'id');
      elsif n->'doc'->'log'->0 is distinct from o->'doc'->'log'->0 and n->'doc'->'log'->0->>'t' ~ ': (no respondió|respondió|objeción)' then perform privado.anota('Registró un contacto',s,'Cliente',n->>'id'); end if;
    end if;
  elsif tg_table_name='visitas' then select doc->>'name' into s from public.clientes where id=n->>'cliente_id';
    if tg_op='INSERT' then perform privado.anota('Agendó una visita',s,'Visita',n->>'id');
    elsif n->'doc'->>'status' is distinct from o->'doc'->>'status' then perform privado.anota(case n->'doc'->>'status' when 'Realizada' then 'Realizó la visita' when 'Cancelada' then 'Canceló la visita' when 'Programada' then 'Reprogramó la visita' else 'Marcó que no asistió' end,s,'Visita',n->>'id');
    elsif n->'doc'->>'d' is distinct from o->'doc'->>'d' or n->'doc'->>'h' is distinct from o->'doc'->>'h' then perform privado.anota('Reprogramó la visita',s,'Visita',n->>'id'); end if;
  elsif tg_table_name='propiedades' then s:=coalesce(n->>'titulo',o->>'titulo');
    if tg_op='INSERT' then perform privado.anota('Agregó una propiedad',s,'Propiedad',n->>'id');
    elsif tg_op='DELETE' then perform privado.anota('Eliminó una propiedad',s,'Propiedad',o->>'id');
    else
      if n->>'precio' is distinct from o->>'precio' and (o->>'precio')::numeric>0 then perform privado.anota('Cambió el precio de US$'||to_char((o->>'precio')::numeric,'FM999,999,999')||' a US$'||to_char((n->>'precio')::numeric,'FM999,999,999'),s,'Propiedad',n->>'id',case when auth.uid() is null then 'Propietario' end); end if;
      if n->>'publicada' is distinct from o->>'publicada' then perform privado.anota(case when (n->>'publicada')::boolean then 'Publicó la propiedad' else 'Retiró la propiedad del catálogo' end,s,'Propiedad',n->>'id'); end if;
      if n->>'estatus' is distinct from o->>'estatus' then perform privado.anota('Marcó como '||lower(n->>'estatus')||' la propiedad',s,'Propiedad',n->>'id'); end if;
    end if;
  elsif tg_table_name='altas' then perform privado.anota('Preparó un enlace para el propietario',n->>'nombre','Propiedad',n->>'propiedad_id');
  elsif tg_table_name='contratos' then
    if o->>'firmado' is null and n->>'firmado' is not null then select titulo into s from public.propiedades where id=n->>'propiedad_id'; perform privado.anota('Firmó el contrato',s,'Propiedad',n->>'propiedad_id',n->>'propietario'); end if;
  elsif tg_table_name='comisiones' then
    if tg_op='INSERT' then perform privado.anota('Registró la venta de '||(n->>'propiedad'),n->>'cliente','Venta',n->>'cliente_id'); else perform privado.anota('Anuló la venta de '||(o->>'propiedad'),o->>'cliente','Venta',o->>'cliente_id'); end if;
  elsif tg_table_name='equipo' then
    if tg_op='INSERT' then perform privado.anota('Creó su acceso','','Acceso',n->>'id',n->>'nombre');
    elsif n->>'activo' is distinct from o->>'activo' then perform privado.anota(case when (n->>'activo')::boolean then 'Activó el acceso de' else 'Desactivó el acceso de' end,n->>'nombre','Acceso',n->>'id'); end if;
  end if;
  return null;
exception when others then return null;
end $f$;
create trigger mov after insert or update or delete on public.clientes for each row execute function privado.mov();
create trigger mov after insert or update on public.visitas for each row execute function privado.mov();
create trigger mov after insert or update or delete on public.propiedades for each row execute function privado.mov();
create trigger mov after insert on public.altas for each row execute function privado.mov();
create trigger mov after update on public.contratos for each row execute function privado.mov();
create trigger mov after insert or delete on public.comisiones for each row execute function privado.mov();
create trigger mov after insert or update on public.equipo for each row execute function privado.mov();

create function privado.totales(p_de timestamptz,p_a timestamptz) returns jsonb language sql stable security definer set search_path='' as $f$
 select jsonb_build_object('personas',(select count(distinct sesion) from public.interes where clase='Vista' and creado>=p_de and creado<p_a),
  'interesados',(select count(distinct sesion) from public.interes where clase<>'Vista' and creado>=p_de and creado<p_a),
  'clientes',(select count(*) from public.clientes where creado>=p_de and creado<p_a),
  'visitas',(select count(*) from public.visitas where doc->>'status'='Realizada' and doc->>'d'>=(p_de at time zone 'America/Santo_Domingo')::date::text and doc->>'d'<(p_a at time zone 'America/Santo_Domingo')::date::text),
  'captadas',(select count(*) from public.contratos where firmado>=p_de and firmado<p_a))
  ||(select jsonb_build_object('ventas',count(*),'vendido',coalesce(sum(precio),0),'comision',coalesce(sum(total),0),'empresa',coalesce(sum(monto_empresa),0)) from public.comisiones where cobrada>=p_de and cobrada<p_a) $f$;

create function public.estadisticas(p_dias int) returns jsonb language plpgsql stable security definer set search_path='' as $f$
declare z text:='America/Santo_Domingo'; h date:=(now() at time zone z)::date; n int:=case when p_dias in (7,30,90) then p_dias else 30 end; d0 date:=h-n+1; a timestamptz:=d0::timestamp at time zone z; b timestamptz:=(h+1)::timestamp at time zone z; a0 timestamptz:=(d0-n)::timestamp at time zone z; paso int:=case when n=90 then 7 else 1 end; u uuid:=auth.uid();
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  return jsonb_build_object('dias',n,'de',d0,'a',h,'hoy',privado.totales(a,b),'antes',privado.totales(a0,a),
   'serie',(select jsonb_agg(jsonb_build_object('d',g,'n',(select count(distinct sesion) from public.interes where clase='Vista' and creado>=g::timestamp at time zone z and creado<least(g+paso,h+1)::timestamp at time zone z)) order by g) from (select (d0+i*paso) g from generate_series(0,(n-1)/paso) i) s),
   'origenes',coalesce((select jsonb_agg(jsonb_build_object('o',o,'n',c) order by c desc,o) from (select origen o,count(distinct sesion) c from public.interes where creado>=a and creado<b group by 1) q),'[]'::jsonb),
   'propiedades',coalesce((select jsonb_agg(to_jsonb(q) order by q.personas desc,q.interesados desc,q.titulo) from (select p.id,p.titulo,p.zona,p.publicada,
      (select count(distinct sesion) from public.interes i where i.propiedad_id=p.id and clase='Vista' and creado>=a and creado<b) personas,
      (select count(distinct sesion) from public.interes i where i.propiedad_id=p.id and clase<>'Vista' and creado>=a and creado<b) interesados,
      (select count(*) from public.clientes c where c.doc->>'prop'=p.id and c.creado>=a and c.creado<b) clientes,
      (select count(*) from public.visitas v where v.doc->>'prop'=p.id and v.doc->>'status'='Realizada' and v.doc->>'d'>=d0::text and v.doc->>'d'<=h::text) visitas
      from public.propiedades p where p.estatus<>'Vendida' order by 5 desc,6 desc,2 limit 50) q),'[]'::jsonb),
   'equipo',coalesce((select jsonb_agg(jsonb_build_object('id',e.id,'nombre',e.nombre,'rol',e.rol,'activo',e.activo)||privado.actividad(e.id,e.rol='dueno',d0,h+1)||jsonb_build_object(
      'cartera',(select count(*) from public.clientes c where (c.asesor=e.id or (e.id=u and c.asesor is null)) and coalesce(c.doc->>'off','')='' and c.doc->>'stage'<>'Cobrado'),
      'vencidos',(select count(*) from public.clientes c where (c.asesor=e.id or (e.id=u and c.asesor is null)) and coalesce(c.doc->>'off','')='' and c.doc->>'stage'<>'Cobrado' and case when c.doc->>'stage'='Nuevo' and coalesce((c.doc->>'first')::numeric,0)=0 then c.creado<now()-interval '5 minutes' else c.doc->'next'->>'d'<h::text end),
      'demora',(select round((percentile_cont(0.5) within group (order by ((c.doc->>'first')::numeric-(c.doc->>'at')::numeric)/60000))::numeric) from public.clientes c where c.asesor=e.id and c.creado>=a and c.creado<b and (c.doc->>'first')::numeric>0 and (c.doc->>'first')::numeric>=(c.doc->>'at')::numeric),
      'ganado',(select coalesce(sum(monto_asesor),0) from public.comisiones k where k.asesor=e.id and cobrada>=a and cobrada<b)+(select coalesce(sum(monto_captador),0) from public.comisiones k where k.captador=e.id and cobrada>=a and cobrada<b),
      'ultimo',greatest((select last_sign_in_at from auth.users x where x.id=e.id),(select max(creado) from public.movimientos m where m.quien=e.id))) order by e.activo desc,e.rol='dueno',e.nombre) from public.equipo e where e.rol='vendedor' or e.id=u),'[]'::jsonb));
end $f$;

do $$ declare d text; n text; begin d:=pg_get_functiondef('privado.asignado()'::regprocedure); n:=replace(d,'if new.asesor is not null and',$a$if coalesce(current_setting('soydueno.masivo',true),'')<>'1' and new.asesor is not null and$a$); if n=d then raise exception 'asignado'; end if; execute n; end $$;
create function public.pasar_clientes(p_de uuid,p_a uuid) returns int language plpgsql security definer set search_path='' as $f$
declare n int; x text; y text;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select nombre into x from public.equipo where id=p_de; select nombre into y from public.equipo where id=p_a and activo;
  if x is null or y is null or p_de=p_a then raise exception 'Elija una persona activa.'; end if;
  perform set_config('soydueno.masivo','1',true);
  update public.clientes set asesor=p_a where asesor=p_de; get diagnostics n=row_count;
  perform set_config('soydueno.masivo','',true);
  if n>0 then perform privado.anota('Pasó '||n||case when n=1 then ' cliente' else ' clientes' end||' de '||x||' a '||y,'','Cliente',p_a::text); if p_a<>auth.uid() then perform privado.avisar(p_a::text,'Clientes asignados',n||case when n=1 then ' cliente' else ' clientes' end||' de '||x); end if; end if;
  return n;
end $f$;
revoke all on function public.estadisticas(int),public.pasar_clientes(uuid,uuid) from public,anon; grant execute on function public.estadisticas(int),public.pasar_clientes(uuid,uuid) to authenticated;
revoke all on function privado.anota(text,text,text,text,text),privado.mov(),privado.totales(timestamptz,timestamptz) from public,anon,authenticated;
