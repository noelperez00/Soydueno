-- Publicar propiedad más fácil: «Prefiero que me llamen», recordatorio al día siguiente y embudo por paso.
alter table public.altas add column if not exists llamar timestamptz, add column if not exists aviso_equipo timestamptz;

-- En qué paso va el dueño, según lo que ya guardó.
create or replace function privado.alta_paso(a public.altas) returns text language sql stable security definer set search_path to '' as $$
  select case when a.contrato_id is null then 'Propiedad y fotos'
    when exists(select 1 from public.contrato_firmas f where f.contrato_id=a.contrato_id) or exists(select 1 from public.contratos k where k.id=a.contrato_id and k.estado not in ('Enviado','Por firmar')) then 'Firma'
    when exists(select 1 from public.contratos k where k.id=a.contrato_id and k.estado='Por firmar') then 'Firma'
    else 'Acuerdo y datos' end
$$;

-- «Prefiero que me llamen»: avisa al equipo con el nombre, el teléfono y el paso. Una vez por hora como máximo.
create or replace function public.alta_llamar(p_llave text) returns text language plpgsql security definer set search_path to '' as $$
declare a public.altas;
begin
  select * into a from public.altas where llave=p_llave for update;
  if not found then raise exception 'El enlace no es válido.'; end if;
  if a.llamar is not null and a.llamar>now()-interval '1 hour' then return a.telefono; end if;
  update public.altas set llamar=now() where id=a.id;
  perform privado.avisar('duenos','Propietario pide que lo llamen',a.nombre||' · +'||a.telefono||' · Está en: '||privado.alta_paso(a));
  return a.telefono;
end $$;
revoke all on function public.alta_llamar(text) from public, anon, authenticated;
grant execute on function public.alta_llamar(text) to service_role;
revoke all on function privado.alta_paso(public.altas) from public, anon, authenticated;

-- Avisos que también llegan por correo a los dueños de la empresa.
create or replace function privado.avisar(destino text, titulo text, cuerpo text) returns void language plpgsql security definer set search_path to '' as $f$
declare u record;
begin
  perform net.http_post(url:='https://iupuqxexefuypcypdpil.supabase.co/functions/v1/avisar',
    headers:=jsonb_build_object('Content-Type','application/json','x-aviso',(select valor from public.llaves where nombre='aviso')),
    body:=jsonb_build_object('destino',destino,'titulo',titulo,'cuerpo',cuerpo));
  if destino='duenos' and titulo in ('Solicitud de visita','Propietario desea vender','Nueva solicitud','Contrato firmado','Comprador perdido después de una visita','Propiedad vendida con compradores en proceso','Propiedad retirada con compradores en proceso','Propietario vendió a un comprador de Soy Dueño','Propietario informa una venta','Propietario pide que lo llamen','Propietario no terminó de publicar') then
    for u in select x.email from auth.users x join public.equipo e on e.id=x.id where e.rol='dueno' and e.activo loop
      perform privado.correo('aviso',u.email::text,jsonb_build_object('titulo',titulo,'cuerpo',cuerpo),'aviso:'||gen_random_uuid());
    end loop;
  end if;
exception when others then null; -- Un fallo del aviso nunca impide guardar.
end $f$;

-- Ronda de correos: recordatorio al dueño a las 24 horas (antes 3 días) y aviso al equipo.
create or replace function privado.correos_ronda()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t timestamp:=now() at time zone 'America/Santo_Domingo'; d date:=t::date; h int:=extract(hour from t); a public.altas; c public.contratos; v record; i jsonb;
begin
  if h between 9 and 18 then
    -- Al día siguiente sin terminar: aviso al equipo una sola vez (sirve aunque el dueño no tenga correo).
    for a in select * from public.altas x where x.aviso_equipo is null and x.llamar is null and x.creado<now()-interval '1 day' and x.creado>now()-interval '15 days' and x.vence>now() and (x.contrato_id is null or exists(select 1 from public.contratos k where k.id=x.contrato_id and k.estado in ('Enviado','Por firmar') and not exists(select 1 from public.contrato_firmas f where f.contrato_id=k.id))) loop
      update public.altas set aviso_equipo=now() where id=a.id;
      perform privado.avisar('duenos','Propietario no terminó de publicar',a.nombre||' · +'||a.telefono||' · Se quedó en: '||privado.alta_paso(a));
    end loop;
    for a in select * from public.altas x where x.correo<>'' and x.creado<now()-interval '1 day' and x.vence>now()+interval '1 day' and not exists(select 1 from public.correos where clave='recordatorio:'||x.id) and (x.contrato_id is null or exists(select 1 from public.contratos k where k.id=x.contrato_id and k.estado in ('Enviado','Por firmar'))) loop perform privado.alta_correo_envia(a,'recordatorio'); end loop;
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
end $function$
;

-- Embudo: cuántos dueños llegan a cada paso.
create or replace function public.embudo_altas(p_dias integer default 30) returns table(orden integer, paso text, total bigint) language sql stable security definer set search_path to '' as $$
  with a as (select x.*, k.estado ke, exists(select 1 from public.contrato_firmas f where f.contrato_id=x.contrato_id) fi
    from public.altas x left join public.contratos k on k.id=x.contrato_id
    where (select privado.es_dueno()) and x.creado>now()-make_interval(days=>least(greatest(p_dias,1),365)))
  select * from (values
    (1,'Comenzaron',(select count(*) from a)),
    (2,'Abrieron su enlace',(select count(*) from a where abierto is not null or contrato_id is not null)),
    (3,'Subieron la propiedad y las fotos',(select count(*) from a where contrato_id is not null)),
    (4,'Llenaron sus datos',(select count(*) from a where fi or ke in ('Por firmar','Firmado','Terminado'))),
    (5,'Firmaron',(select count(*) from a where fi or ke in ('Firmado','Terminado'))),
    (6,'Pidieron que los llamen',(select count(*) from a where llamar is not null))) v(orden,paso,total)
$$;
revoke all on function public.embudo_altas(integer) from public, anon;
grant execute on function public.embudo_altas(integer) to authenticated;
