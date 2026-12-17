-- Enlace único para propietarios: completan la propiedad, aceptan la comisión y firman.
create table public.altas(
  id uuid primary key default gen_random_uuid(), llave text not null unique, nombre text not null check(char_length(nombre) between 2 and 80), telefono text not null check(telefono ~ '^[0-9]{10,15}$'),
  tipo text not null check(tipo in ('Exclusiva','Exclusiva compartida','Sin exclusividad')), dias int not null check(dias between 30 and 365), comision numeric(5,2) not null check(comision>0 and comision<=15),
  propiedad_id text references public.propiedades(id) on delete set null, contrato_id uuid unique references public.contratos(id) on delete cascade, fotos text[] not null default '{}',
  creado_por uuid, creado timestamptz not null default now(), vence timestamptz not null default now()+interval '15 days', abierto timestamptz);
create index on public.altas(propiedad_id);
alter table public.altas enable row level security;
revoke all on public.altas from anon,authenticated;
grant select on public.altas to authenticated;
create policy ver on public.altas for select to authenticated using ((select privado.es_dueno()));
alter publication supabase_realtime add table public.altas;

create function public.crear_alta(p_nombre text,p_telefono text,p_tipo text,p_dias int,p_comision numeric,p_propiedad text default null) returns uuid language plpgsql security definer set search_path='' as $f$
declare e jsonb; f text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); r uuid; fs text[]:='{}';
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then raise exception 'Complete primero los datos legales.'; end if;
  if char_length(f)=10 then f:='1'||f; end if;
  if p_propiedad is not null then
    select fotos into fs from public.propiedades where id=p_propiedad; if not found then raise exception 'Propiedad no encontrada.'; end if;
    if exists(select 1 from public.contratos where propiedad_id=p_propiedad and estado='Firmado') then raise exception 'Esta propiedad ya tiene un contrato firmado.'; end if;
    delete from public.altas where propiedad_id=p_propiedad and contrato_id is null;
  end if;
  insert into public.altas(llave,nombre,telefono,tipo,dias,comision,propiedad_id,fotos,creado_por)
  values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),upper(left(n,1))||substr(n,2),f,p_tipo,p_dias,round(p_comision,2),p_propiedad,coalesce(fs,'{}'),auth.uid()) returning id into r;
  return r;
end $f$;

create function public.borrar_alta(p_id uuid) returns void language plpgsql security definer set search_path='' as $f$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  delete from public.altas where id=p_id and contrato_id is null; if not found then raise exception 'Este enlace ya se completó.'; end if;
end $f$;

-- El propietario completa la ficha. Crea la propiedad sin publicar y su contrato, con la misma llave del enlace.
create function public.alta_completar(p_id uuid,p jsonb,p_ip text,p_equipo text) returns uuid language plpgsql security definer set search_path='' as $f$
declare a public.altas; e jsonb; c public.contratos; pid text; k uuid; pr numeric:=round((p->>'precio')::numeric,2); fs text[]; am text[]; i jsonb;
begin
  select * into a from public.altas where id=p_id for update; if not found then raise exception 'El enlace no es válido.'; end if;
  if a.contrato_id is null and a.vence<now() then raise exception 'El enlace venció. Pida uno nuevo a Soy Dueño.'; end if;
  if pr is null or pr<=0 or pr>999999999 then raise exception 'Escriba el precio.'; end if;
  if a.contrato_id is not null then
    select * into c from public.contratos where id=a.contrato_id for update;
    if c.estado not in ('Enviado','Por firmar') or exists(select 1 from public.contrato_firmas where contrato_id=c.id) then raise exception 'El contrato ya tiene una firma y no se puede cambiar.'; end if;
  end if;
  select coalesce(array_agg(v order by o),'{}') into fs from jsonb_array_elements_text(coalesce(p->'fotos','[]'::jsonb)) with ordinality x(v,o) where v=any(a.fotos);
  select coalesce(array_agg(v order by o),'{}') into am from jsonb_array_elements_text(coalesce(p->'amenidades','[]'::jsonb)) with ordinality x(v,o);
  pid:=a.propiedad_id;
  if pid is null then
    pid:='d'||replace(gen_random_uuid()::text,'-','');
    insert into public.propiedades(id,titulo,tipo,zona,precio) values(pid,p->>'titulo',p->>'tipo',p->>'zona',pr);
    insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(pid,a.nombre,a.comision,jsonb_build_object('dev',a.nombre,'status','Disponible','pub',false,'auth',false,'at',(extract(epoch from now())*1000)::bigint));
  end if;
  update public.propiedades set titulo=p->>'titulo',tipo=p->>'tipo',zona=p->>'zona',precio=case when consultar then 0 else pr end,habitaciones=coalesce((p->>'habitaciones')::int,0),banos=coalesce((p->>'banos')::numeric,0),parqueos=coalesce((p->>'parqueos')::int,0),metros=coalesce((p->>'metros')::numeric,0),
    estado=coalesce(p->>'estado',''),entrega=coalesce(p->>'entrega',''),descripcion=coalesce(p->>'descripcion',''),amenidades=am,fotos=fs where id=pid;
  update public.propiedades_internas x set comision=a.comision,doc=x.doc||(select jsonb_build_object('title',q.titulo,'type',q.tipo,'zone',q.zona,'use',q.uso,'price',pr,'comm',a.comision,'beds',q.habitaciones,'baths',q.banos,'park',q.parqueos,'m2',q.metros,'estado',q.estado,'entrega',q.entrega,'desc',q.descripcion,'amen',to_jsonb(q.amenidades),'pics',to_jsonb(q.fotos)) from public.propiedades q where q.id=pid) where x.propiedad_id=pid;
  i:=(select jsonb_build_object('titulo',titulo,'tipo',tipo,'zona',zona) from public.propiedades where id=pid);
  if a.contrato_id is not null then
    update public.contratos set precio=pr,propiedad=i,estado='Enviado',texto=null,huella=null,firmantes='[]' where id=a.contrato_id; k:=a.contrato_id;
  else
    select doc into e from public.ajustes_internos where id=1;
    update public.contratos set estado='Anulado' where propiedad_id=pid and estado in ('Enviado','Por firmar');
    insert into public.contratos(propiedad_id,tipo,dias,comision,precio,propietario,telefono,llave,empresa,propiedad,creado_por,abierto)
    values(pid,a.tipo,a.dias,a.comision,pr,a.nombre,a.telefono,a.llave,jsonb_build_object('legal',e->>'legal','rnc',e->>'rnc','dom',e->>'dom','rep',e->>'rep','whatsapp',(select whatsapp from public.ajustes where id=1)),i,a.creado_por,now()) returning id into k;
    insert into public.contrato_eventos(contrato_id,hecho) values(k,'Contrato emitido por '||(e->>'legal')||', representada por '||(e->>'rep')||'.');
    perform privado.avisar('duenos','Propiedad completada',a.nombre||'. '||(i->>'titulo'));
  end if;
  insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(k,'El propietario completó los datos de la propiedad. Precio: US$'||to_char(pr,'FM999,999,990.00'),p_ip,p_equipo);
  update public.altas set propiedad_id=pid,contrato_id=k where id=a.id;
  return k;
end $f$;

-- Al firmarse, la propiedad deja «Consultar precio» y toma el precio autorizado.
create function privado.al_firmar() returns trigger language plpgsql security definer set search_path='' as $f$
begin
  update public.propiedades set precio=new.precio,consultar=false,autorizada=true where id=new.propiedad_id and consultar;
  if found then update public.propiedades_internas set doc=doc||jsonb_build_object('price',new.precio,'consultar',false) where propiedad_id=new.propiedad_id; end if;
  return null;
end $f$;
create trigger al_firmar after update of estado on public.contratos for each row when (new.estado='Firmado' and old.estado is distinct from 'Firmado') execute function privado.al_firmar();

revoke all on function public.crear_alta(text,text,text,int,numeric,text),public.borrar_alta(uuid),public.alta_completar(uuid,jsonb,text,text),privado.al_firmar() from public,anon,authenticated;
grant execute on function public.crear_alta(text,text,text,int,numeric,text),public.borrar_alta(uuid) to authenticated;
grant execute on function public.alta_completar(uuid,jsonb,text,text) to service_role;
