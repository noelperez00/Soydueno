-- Contratos en pesos y contratos de prueba.
alter table public.contratos add column if not exists moneda text not null default 'USD' check (moneda in ('USD','DOP'));
alter table public.contratos add column if not exists prueba boolean not null default false;
alter table public.altas add column if not exists prueba boolean not null default false;
CREATE OR REPLACE FUNCTION public.alta_completar(p_id uuid, p jsonb, p_ip text, p_equipo text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare a public.altas; e jsonb; c public.contratos; pid text; k uuid; pr numeric:=round((p->>'precio')::numeric,2); fs text[]; am text[]; i jsonb; ya text[]:='{}'; mo text:=case when p->>'moneda'='DOP' then 'DOP' else 'USD' end;
begin
  select * into a from public.altas where id=p_id for update; if not found then raise exception 'El enlace no es válido.'; end if;
  if a.contrato_id is null and a.vence<now() then raise exception 'El enlace venció. Pida uno nuevo a Soy Dueño.'; end if;
  if pr is null or pr<=0 or pr>999999999 then raise exception 'Escriba el precio.'; end if;
  if a.contrato_id is not null then
    select * into c from public.contratos where id=a.contrato_id for update;
    if c.estado not in ('Enviado','Por firmar') or exists(select 1 from public.contrato_firmas where contrato_id=c.id) then raise exception 'El contrato ya tiene una firma y no se puede cambiar.'; end if;
  end if;
  pid:=a.propiedad_id;
  if a.prueba and pid is null then raise exception 'La prueba necesita una propiedad.'; end if;
  if pid is not null then select fotos into ya from public.propiedades where id=pid; end if;
  select coalesce(array_agg(v order by o),'{}') into fs from jsonb_array_elements_text(coalesce(p->'fotos','[]'::jsonb)) with ordinality x(v,o) where v=any(a.fotos) or v=any(ya);
  select coalesce(array_agg(v order by o),'{}') into am from jsonb_array_elements_text(coalesce(p->'amenidades','[]'::jsonb)) with ordinality x(v,o);
  if not a.prueba then
  if pid is null then
    pid:='d'||replace(gen_random_uuid()::text,'-','');
    insert into public.propiedades(id,titulo,tipo,zona,precio) values(pid,p->>'titulo',p->>'tipo',p->>'ciudad',pr);
    insert into public.propiedades_internas(propiedad_id,constructora,comision,doc) values(pid,a.nombre,a.comision,jsonb_build_object('dev',a.nombre,'tel',a.telefono,'status','Disponible','pub',false,'auth',false,'at',(extract(epoch from now())*1000)::bigint));
  end if;
  update public.propiedades set titulo=p->>'titulo',tipo=p->>'tipo',provincia=p->>'provincia',ciudad=p->>'ciudad',sector=coalesce(p->>'sector',''),precio=case when consultar or mo='DOP' then 0 else pr end,precio_rd=case when mo='DOP' then pr else 0 end,habitaciones=coalesce((p->>'habitaciones')::int,0),banos=coalesce((p->>'banos')::numeric,0),parqueos=coalesce((p->>'parqueos')::int,0),metros=coalesce((p->>'metros')::numeric,0),
    estado=coalesce(p->>'estado',''),entrega=coalesce(p->>'entrega',''),descripcion=coalesce(p->>'descripcion',''),amenidades=am,fotos=fs,videos=coalesce((select array_agg(v order by o) from jsonb_array_elements_text(coalesce(p->'videos','[]'::jsonb)) with ordinality x(v,o) where v=any(a.videos) or v=any(propiedades.videos)),'{}') where id=pid;
  update public.propiedades_internas x set comision=a.comision,doc=x.doc||(select jsonb_build_object('title',q.titulo,'type',q.tipo,'zone',q.zona,'prov',q.provincia,'city',q.ciudad,'sector',q.sector,'use',q.uso,'price',case when mo='USD' then pr else 0 end,'prd',case when mo='DOP' then pr else 0 end,'comm',a.comision,'beds',q.habitaciones,'baths',q.banos,'park',q.parqueos,'m2',q.metros,'estado',q.estado,'entrega',q.entrega,'desc',q.descripcion,'amen',to_jsonb(q.amenidades),'pics',to_jsonb(q.fotos),'vids',to_jsonb(q.videos)) from public.propiedades q where q.id=pid) where x.propiedad_id=pid;
  end if;
  i:=(select jsonb_build_object('titulo',titulo,'tipo',tipo,'zona',zona||case when provincia in ('',ciudad) or ciudad='Santo Domingo' then '' else ', provincia '||provincia end) from public.propiedades where id=pid);
  if a.contrato_id is not null then
    update public.contratos set precio=pr,moneda=mo,propiedad=i,estado='Enviado',texto=null,huella=null,firmantes='[]' where id=a.contrato_id; k:=a.contrato_id;
  else
    select doc into e from public.ajustes_internos where id=1;
    update public.contratos set estado='Anulado' where propiedad_id=pid and estado in ('Enviado','Por firmar') and prueba=a.prueba;
    insert into public.contratos(propiedad_id,tipo,dias,comision,precio,moneda,prueba,propietario,telefono,llave,empresa,propiedad,creado_por,abierto)
    values(pid,a.tipo,a.dias,a.comision,pr,mo,a.prueba,a.nombre,a.telefono,a.llave,jsonb_build_object('legal',e->>'legal','rnc',e->>'rnc','dom',e->>'dom','rep',e->>'rep','whatsapp',(select whatsapp from public.ajustes where id=1)),i,a.creado_por,now()) returning id into k;
    insert into public.contrato_eventos(contrato_id,hecho) values(k,'Contrato emitido por '||(e->>'legal')||case when e->>'rep'=e->>'legal' then '.' else ', representada por '||(e->>'rep')||'.' end);
    if a.codigo<>'' then insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(k,'El propietario entró con su código de acceso.',p_ip,p_equipo); end if;
    if not a.prueba then perform privado.avisar('duenos','Propiedad confirmada',a.nombre||'. '||(i->>'titulo')); end if;
  end if;
  insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(k,'El propietario confirmó los datos de la propiedad. Precio: '||case when mo='DOP' then 'RD$' else 'US$' end||to_char(pr,'FM999,999,990.00'),p_ip,p_equipo);
  update public.altas set propiedad_id=pid,contrato_id=k where id=a.id;
  return k;
end $function$
;
CREATE OR REPLACE FUNCTION public.contrato_firmar(p_id uuid, p_orden integer, p_huella text, p_trazo text, p_foto text, p_ip text, p_equipo text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c public.contratos; x jsonb; hoy date:=(now() at time zone 'America/Santo_Domingo')::date; tel text:='';
begin
  select * into c from public.contratos where id=p_id for update; if not found or c.estado<>'Por firmar' or c.vence<now() then raise exception 'Este contrato ya no se puede firmar.'; end if;
  if c.huella is distinct from p_huella or encode(extensions.digest(c.texto,'sha256'),'hex')<>p_huella then raise exception 'El contrato cambió. Vuelva a leerlo antes de firmar.'; end if;
  if p_orden<>(select count(*) from public.contrato_firmas where contrato_id=p_id) then raise exception 'Esta firma ya se recibió.'; end if;
  x:=c.firmantes->p_orden; if x is null then raise exception 'Firma no esperada.'; end if;
  if coalesce((c.datos->>'sms')::boolean,false) then
    update public.contrato_codigos set usado=now() where id=(select id from public.contrato_codigos where contrato_id=p_id and orden=p_orden and huella=p_huella and usado is null and verificado>now()-interval '30 minutes' order by enviado desc limit 1) returning telefono into tel;
    if not found then raise exception 'Confirme primero el código enviado a su teléfono.'; end if;
  end if;
  insert into public.contrato_firmas(contrato_id,orden,nombre,documento,papel,trazo,foto,huella,ip,equipo,telefono) values(p_id,p_orden,x->>'nombre',x->>'documento',x->>'papel',p_trazo,p_foto,p_huella,p_ip,p_equipo,coalesce(tel,''));
  insert into public.contrato_eventos(contrato_id,hecho,ip,equipo) values(p_id,'Firmó '||(x->>'nombre')||', '||(x->>'papel')||'.',p_ip,p_equipo);
  if p_orden+1<jsonb_array_length(c.firmantes) then return 'Por firmar'; end if;
  update public.contratos set estado='Firmado',firmado=now(),inicio=hoy,fin=hoy+c.dias where id=p_id;
  if c.prueba then
    perform privado.avisar('duenos','Prueba firmada',(c.propiedad->>'titulo')||'. No cambia la propiedad.');
    return 'Firmado';
  end if;
  update public.propiedades set autorizada=true where id=c.propiedad_id;
  update public.propiedades_internas set doc=doc||jsonb_build_object('auth',true,'comm',c.comision),comision=c.comision where propiedad_id=c.propiedad_id;
  perform privado.avisar('duenos','Contrato firmado',c.propietario||'. '||(c.propiedad->>'titulo'));
  return 'Firmado';
end $function$
;
CREATE OR REPLACE FUNCTION public.crear_contrato(p_propiedad text, p_tipo text, p_dias integer, p_comision numeric, p_nombre text, p_telefono text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.propiedades; e jsonb; t text:=translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'); f text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); c uuid; mo text:='USD'; pr numeric;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select * into p from public.propiedades where id=p_propiedad; if not found then raise exception 'Propiedad no encontrada.'; end if;
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then raise exception 'Complete primero los datos legales.'; end if;
  if coalesce(p.precio,0)>0 then pr:=p.precio; elsif coalesce(p.precio_rd,0)>0 then pr:=p.precio_rd; mo:='DOP'; else pr:=(select (i.doc->>'price')::numeric from public.propiedades_internas i where i.propiedad_id=p.id); end if;
  if coalesce(pr,0)<=0 then raise exception 'Falta el precio de la propiedad.'; end if;
  if char_length(f)=10 then f:='1'||f; end if;
  if exists(select 1 from public.contratos where propiedad_id=p.id and estado='Firmado' and not prueba) then raise exception 'Esta propiedad ya tiene un contrato firmado.'; end if;
  update public.contratos set estado='Anulado' where propiedad_id=p.id and estado in ('Enviado','Por firmar') and not prueba;
  insert into public.contratos(propiedad_id,tipo,dias,comision,precio,moneda,propietario,telefono,llave,empresa,propiedad,creado_por)
  values(p.id,p_tipo,p_dias,round(p_comision,2),pr,mo,upper(left(n,1))||substr(n,2),f,t,jsonb_build_object('legal',e->>'legal','rnc',e->>'rnc','dom',e->>'dom','rep',e->>'rep','whatsapp',(select whatsapp from public.ajustes where id=1)),
    jsonb_build_object('titulo',p.titulo,'tipo',p.tipo,'zona',p.zona),auth.uid()) returning id into c;
  insert into public.contrato_eventos(contrato_id,hecho) values(c,'Contrato emitido por '||(e->>'legal')||case when e->>'rep'=e->>'legal' then '.' else ', representada por '||(e->>'rep')||'.' end);
  return t;
end $function$
;
CREATE OR REPLACE FUNCTION public.crear_alta(p_nombre text, p_telefono text, p_tipo text, p_dias integer, p_comision numeric, p_propiedad text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e jsonb; f text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); r uuid; fs text[]:='{}';
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then raise exception 'Complete primero los datos legales.'; end if;
  if char_length(f)=10 then f:='1'||f; end if;
  if p_propiedad is not null then
    select fotos into fs from public.propiedades where id=p_propiedad; if not found then raise exception 'Propiedad no encontrada.'; end if;
    if exists(select 1 from public.contratos where propiedad_id=p_propiedad and estado='Firmado' and not prueba) then raise exception 'Esta propiedad ya tiene un contrato firmado.'; end if;
    delete from public.altas where propiedad_id=p_propiedad and contrato_id is null and not prueba;
  end if;
  insert into public.altas(llave,nombre,telefono,tipo,dias,comision,propiedad_id,fotos,creado_por)
  values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),upper(left(n,1))||substr(n,2),f,p_tipo,p_dias,round(p_comision,2),p_propiedad,coalesce(fs,'{}'),auth.uid()) returning id into r;
  return r;
end $function$
;
CREATE OR REPLACE FUNCTION public.crear_alta_prueba(p_propiedad text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- Prueba del recorrido del propietario: el dueño de Soy Dueño recibe el mismo enlace y firma, pero nada cambia en la propiedad.
declare e jsonb; r uuid; fs text[]; w text; cm numeric;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then raise exception 'Complete primero los datos legales.'; end if;
  select fotos into fs from public.propiedades where id=p_propiedad; if not found then raise exception 'Propiedad no encontrada.'; end if;
  select coalesce(nullif(comision,0),5) into cm from public.propiedades_internas where propiedad_id=p_propiedad;
  w:=regexp_replace(coalesce((select whatsapp from public.ajustes where id=1),''),'[^0-9]','','g'); if char_length(w)=10 then w:='1'||w; end if;
  update public.contratos set estado='Anulado' where propiedad_id=p_propiedad and prueba and estado in ('Enviado','Por firmar');
  delete from public.altas where propiedad_id=p_propiedad and prueba and contrato_id is null;
  insert into public.altas(llave,nombre,telefono,tipo,dias,comision,propiedad_id,fotos,creado_por,prueba)
  values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),e->>'legal',w,'Exclusiva compartida',90,coalesce(cm,5),p_propiedad,coalesce(fs,'{}'),auth.uid(),true) returning id into r;
  return r;
end $function$;
revoke all on function public.crear_alta_prueba(text) from public, anon;
grant execute on function public.crear_alta_prueba(text) to authenticated;
