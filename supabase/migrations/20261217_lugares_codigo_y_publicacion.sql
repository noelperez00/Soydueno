-- Ubicación por provincia, ciudad y sector; destacadas; código de acceso del enlace; publicación al firmar.
alter table public.propiedades add column provincia text not null default '' check(char_length(provincia)<=40), add column ciudad text not null default '' check(char_length(ciudad)<=40), add column sector text not null default '' check(char_length(sector)<=60), add column destacada boolean not null default false;
create index propiedades_lugar on public.propiedades(provincia,ciudad) where publicada;
create index propiedades_nuevas on public.propiedades(destacada desc,creado desc) where publicada;

-- La zona que se muestra sale siempre del sector y la ciudad.
create function privado.arma_zona() returns trigger language plpgsql set search_path='' as $f$
begin
  if new.ciudad<>'' then new.zona:=case when new.ciudad='Santiago' then coalesce(nullif(new.sector,''),new.ciudad) when new.sector in ('',new.ciudad) then new.ciudad else new.sector||', '||new.ciudad end; end if;
  return new;
end $f$;
create trigger arma_zona before insert or update on public.propiedades for each row execute function privado.arma_zona();

update public.propiedades set provincia='Puerto Plata',ciudad='Puerto Plata',sector='Playa Dorada' where id='riviera-golf-playa-dorada';
update public.propiedades_internas set doc=doc||'{"prov":"Puerto Plata","city":"Puerto Plata","sector":"Playa Dorada"}' where propiedad_id='riviera-golf-playa-dorada';

create or replace view public.catalogo with (security_invoker=true) as
 select id,titulo as title,tipo as type,zona as zone,uso as use,(case when consultar then null::numeric else precio end)::numeric(14,2) as price,habitaciones as beds,banos as baths,parqueos as park,metros as m2,alquiler as rent,estatus as status,estado,entrega,avance,descripcion as "desc",amenidades as amen,fotos,plan,unidades,
  jsonb_build_object('aut',autorizada,'tit',titulo_revisado)||case when estado in ('En construcción','En planos') then jsonb_build_object('per',permisos) else '{}'::jsonb end||case when fideicomiso then '{"fid": true}'::jsonb else '{}'::jsonb end as exp,
  provincia as prov,ciudad as city,sector,destacada as star,creado as at,coalesce(fotos[1],'') as foto,cardinality(fotos) as nf
 from public.propiedades where publicada and (autorizada or consultar) and estatus<>'Vendida';

create or replace function public.guardar_propiedad(p_id text,p jsonb,interno jsonb) returns void language plpgsql set search_path='' as $f$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  insert into public.propiedades as x(id,titulo,tipo,zona,uso,precio,habitaciones,banos,parqueos,metros,alquiler,estatus,estado,entrega,avance,descripcion,amenidades,fotos,plan,unidades,autorizada,titulo_revisado,permisos,fideicomiso,publicada,consultar,provincia,ciudad,sector,destacada)
  values(p_id,p->>'title',p->>'type',p->>'zone',coalesce(nullif(p->>'use',''),'Vivir e invertir'),case when coalesce((p->>'consultar')::boolean,false) then 0 else (p->>'price')::numeric end,coalesce((p->>'beds')::int,0),coalesce((p->>'baths')::numeric,0),coalesce((p->>'park')::int,0),coalesce((p->>'m2')::numeric,0),coalesce((p->>'rent')::numeric,0),
    coalesce(p->>'status','Disponible'),coalesce(p->>'estado',''),coalesce(p->>'entrega',''),coalesce((p->>'avance')::int,0),coalesce(p->>'desc',''),
    coalesce((select array_agg(v) from jsonb_array_elements_text(p->'amen') v),'{}'),coalesce((select array_agg(v) from jsonb_array_elements_text(p->'fotos') v),'{}'),
    nullif(p->'plan','null'::jsonb),coalesce(p->'unidades','[]'::jsonb),coalesce((p->>'auth')::boolean,false),coalesce((p->>'tit')::boolean,false),coalesce((p->>'per')::boolean,false),coalesce((p->>'fid')::boolean,false),coalesce((p->>'pub')::boolean,false) and (coalesce((p->>'auth')::boolean,false) or coalesce((p->>'consultar')::boolean,false)),coalesce((p->>'consultar')::boolean,false),
    coalesce(p->>'prov',''),coalesce(p->>'city',''),coalesce(p->>'sector',''),coalesce((p->>'star')::boolean,false))
  on conflict(id) do update set (titulo,tipo,zona,uso,precio,habitaciones,banos,parqueos,metros,alquiler,estatus,estado,entrega,avance,descripcion,amenidades,fotos,plan,unidades,autorizada,titulo_revisado,permisos,fideicomiso,publicada,consultar,provincia,ciudad,sector,destacada)
    =(excluded.titulo,excluded.tipo,excluded.zona,excluded.uso,excluded.precio,excluded.habitaciones,excluded.banos,excluded.parqueos,excluded.metros,excluded.alquiler,excluded.estatus,excluded.estado,excluded.entrega,excluded.avance,excluded.descripcion,excluded.amenidades,excluded.fotos,excluded.plan,excluded.unidades,excluded.autorizada,excluded.titulo_revisado,excluded.permisos,excluded.fideicomiso,excluded.publicada,excluded.consultar,excluded.provincia,excluded.ciudad,excluded.sector,excluded.destacada);
  insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(p_id,coalesce(interno->>'dev',''),coalesce((interno->>'comm')::numeric,5),interno)
  on conflict(propiedad_id) do update set constructora=excluded.constructora,comision=excluded.comision,doc=excluded.doc;
end $f$;

-- Código de acceso de seis números, generado al crear el enlace.
alter table public.altas add column codigo text not null default '' check(codigo ~ '^([0-9]{6})?$'), add column intentos smallint not null default 0;
create function privado.codigo_nuevo() returns text language sql volatile set search_path='' as $f$
  select lpad(((('x'||encode(extensions.gen_random_bytes(7),'hex'))::bit(56)::bigint)%1000000)::text,6,'0') $f$;
create function privado.pone_codigo() returns trigger language plpgsql security definer set search_path='' as $f$ begin if new.codigo='' then new.codigo:=privado.codigo_nuevo(); end if; return new; end $f$;
create trigger pone_codigo before insert on public.altas for each row execute function privado.pone_codigo();
create function public.alta_codigo(p_llave text,p_codigo text) returns text language plpgsql security definer set search_path='' as $f$
declare a public.altas;
begin
  select * into a from public.altas where llave=p_llave for update; if not found or a.codigo='' then return 'ok'; end if;
  if a.intentos>=8 then return 'bloqueado'; end if;
  if a.codigo=coalesce(p_codigo,'') then if a.intentos>0 then update public.altas set intentos=0 where id=a.id; end if; return 'ok'; end if;
  if coalesce(p_codigo,'')='' then return 'falta'; end if;
  update public.altas set intentos=a.intentos+1 where id=a.id; return case when a.intentos+1>=8 then 'bloqueado' else 'mal' end;
end $f$;
create function public.renovar_codigo(p_id uuid) returns text language plpgsql security definer set search_path='' as $f$
declare c text;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  update public.altas set codigo=privado.codigo_nuevo(),intentos=0 where id=p_id returning codigo into c; if c is null then raise exception 'El enlace no existe.'; end if; return c;
end $f$;

create or replace function public.alta_completar(p_id uuid,p jsonb,p_ip text,p_equipo text) returns uuid language plpgsql security definer set search_path='' as $f$
declare a public.altas; e jsonb; c public.contratos; pid text; k uuid; pr numeric:=round((p->>'precio')::numeric,2); fs text[]; am text[]; i jsonb; ya text[]:='{}';
begin
  select * into a from public.altas where id=p_id for update; if not found then raise exception 'El enlace no es válido.'; end if;
  if a.contrato_id is null and a.vence<now() then raise exception 'El enlace venció. Pida uno nuevo a Soy Dueño.'; end if;
  if pr is null or pr<=0 or pr>999999999 then raise exception 'Escriba el precio.'; end if;
  if a.contrato_id is not null then
    select * into c from public.contratos where id=a.contrato_id for update;
    if c.estado not in ('Enviado','Por firmar') or exists(select 1 from public.contrato_firmas where contrato_id=c.id) then raise exception 'El contrato ya tiene una firma y no se puede cambiar.'; end if;
  end if;
  pid:=a.propiedad_id;
  if pid is not null then select fotos into ya from public.propiedades where id=pid; end if;
  select coalesce(array_agg(v order by o),'{}') into fs from jsonb_array_elements_text(coalesce(p->'fotos','[]'::jsonb)) with ordinality x(v,o) where v=any(a.fotos) or v=any(ya);
  select coalesce(array_agg(v order by o),'{}') into am from jsonb_array_elements_text(coalesce(p->'amenidades','[]'::jsonb)) with ordinality x(v,o);
  if pid is null then
    pid:='d'||replace(gen_random_uuid()::text,'-','');
    insert into public.propiedades(id,titulo,tipo,zona,precio) values(pid,p->>'titulo',p->>'tipo',p->>'ciudad',pr);
    insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(pid,a.nombre,a.comision,jsonb_build_object('dev',a.nombre,'tel',a.telefono,'status','Disponible','pub',false,'auth',false,'at',(extract(epoch from now())*1000)::bigint));
  end if;
  update public.propiedades set titulo=p->>'titulo',tipo=p->>'tipo',provincia=p->>'provincia',ciudad=p->>'ciudad',sector=coalesce(p->>'sector',''),precio=case when consultar then 0 else pr end,habitaciones=coalesce((p->>'habitaciones')::int,0),banos=coalesce((p->>'banos')::numeric,0),parqueos=coalesce((p->>'parqueos')::int,0),metros=coalesce((p->>'metros')::numeric,0),
    estado=coalesce(p->>'estado',''),entrega=coalesce(p->>'entrega',''),descripcion=coalesce(p->>'descripcion',''),amenidades=am,fotos=fs where id=pid;
  update public.propiedades_internas x set comision=a.comision,doc=x.doc||(select jsonb_build_object('title',q.titulo,'type',q.tipo,'zone',q.zona,'prov',q.provincia,'city',q.ciudad,'sector',q.sector,'use',q.uso,'price',pr,'comm',a.comision,'beds',q.habitaciones,'baths',q.banos,'park',q.parqueos,'m2',q.metros,'estado',q.estado,'entrega',q.entrega,'desc',q.descripcion,'amen',to_jsonb(q.amenidades),'pics',to_jsonb(q.fotos)) from public.propiedades q where q.id=pid) where x.propiedad_id=pid;
  i:=(select jsonb_build_object('titulo',titulo,'tipo',tipo,'zona',zona||case when provincia in ('',ciudad) or ciudad='Santo Domingo' then '' else ', provincia '||provincia end) from public.propiedades where id=pid);
  if a.contrato_id is not null then
    update public.contratos set precio=pr,propiedad=i,estado='Enviado',texto=null,huella=null,firmantes='[]' where id=a.contrato_id; k:=a.contrato_id;
  else
    select doc into e from public.ajustes_internos where id=1;
    update public.contratos set estado='Anulado' where propiedad_id=pid and estado in ('Enviado','Por firmar');
    insert into public.contratos(propiedad_id,tipo,dias,comision,precio,propietario,telefono,llave,empresa,propiedad,creado_por,abierto)
    values(pid,a.tipo,a.dias,a.comision,pr,a.nombre,a.telefono,a.llave,jsonb_build_object('legal',e->>'legal','rnc',e->>'rnc','dom',e->>'dom','rep',e->>'rep','whatsapp',(select whatsapp from public.ajustes where id=1)),i,a.creado_por,now()) returning id into k;
    insert into public.contrato_eventos(contrato_id,hecho) values(k,'Contrato emitido por '||(e->>'legal')||', representada por '||(e->>'rep')||'.');
    if a.codigo<>'' then insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(k,'El propietario entró con su código de acceso.',p_ip,p_equipo); end if;
    perform privado.avisar('duenos','Propiedad confirmada',a.nombre||'. '||(i->>'titulo'));
  end if;
  insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(k,'El propietario confirmó los datos de la propiedad. Precio: US$'||to_char(pr,'FM999,999,990.00'),p_ip,p_equipo);
  update public.altas set propiedad_id=pid,contrato_id=k where id=a.id;
  return k;
end $f$;

-- Al completarse las firmas, la propiedad queda autorizada, con su precio, y se publica si está completa.
create or replace function privado.al_firmar() returns trigger language plpgsql security definer set search_path='' as $f$
declare q public.propiedades;
begin
  update public.propiedades set precio=case when consultar then new.precio else precio end,consultar=false,autorizada=true,publicada=publicada or (estatus='Disponible' and cardinality(fotos)>0 and new.precio>0) where id=new.propiedad_id returning * into q;
  if found then update public.propiedades_internas set doc=doc||jsonb_build_object('price',q.precio,'consultar',false,'auth',true,'pub',q.publicada) where propiedad_id=new.propiedad_id; end if;
  return null;
end $f$;
revoke all on function privado.arma_zona(),privado.codigo_nuevo(),privado.pone_codigo(),public.alta_codigo(text,text),public.renovar_codigo(uuid) from public,anon,authenticated;
grant execute on function public.alta_codigo(text,text) to service_role;
grant execute on function public.renovar_codigo(uuid) to authenticated;
