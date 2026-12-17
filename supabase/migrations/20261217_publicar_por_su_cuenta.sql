-- El propietario comienza solo desde la página. Se abre únicamente cuando los datos para contratos están completos, incluido el abogado que aprobó el texto.
alter table public.altas add column propia boolean not null default false,add column previo jsonb not null default '{}',add column origen text not null default '';
create function public.iniciar_alta(p_nombre text,p_telefono text,p_correo text,p_previo jsonb,p_origen text) returns jsonb language plpgsql security definer set search_path='' as $f$
declare e jsonb; f text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); n text:=btrim(regexp_replace(coalesce(p_nombre,''),'\s+',' ','g')); m text:=lower(btrim(coalesce(p_correo,''))); a public.altas; co numeric;
begin
  select doc into e from public.ajustes_internos where id=1;
  if coalesce(e->>'legal','')='' or coalesce(e->>'rnc','')='' or coalesce(e->>'dom','')='' or coalesce(e->>'rep','')='' or coalesce(e->>'abogado','')='' then return null; end if;
  if char_length(n) not between 2 and 80 then raise exception 'Escriba su nombre.'; end if;
  if char_length(f)=10 then f:='1'||f; end if; if char_length(f) not between 11 and 15 then raise exception 'Escriba un teléfono completo, con código de área.'; end if;
  if p_previo is null or jsonb_typeof(p_previo)<>'object' or octet_length(p_previo::text)>6000 then raise exception 'Datos no válidos.'; end if;
  perform pg_advisory_xact_lock(7305);
  if (select count(*) from public.altas where propia and telefono=f and creado>now()-interval '1 day')>=3 or (p_origen<>'' and (select count(*) from public.altas where propia and origen=p_origen and creado>now()-interval '1 day')>=5)
     or (select count(*) from public.altas where propia and creado>now()-interval '1 day')>=40 then raise exception 'Ya comenzó varias publicaciones hoy. Escríbanos por WhatsApp.'; end if;
  co:=coalesce(nullif(e->>'comm','')::numeric,5);
  insert into public.altas(llave,nombre,telefono,correo,tipo,dias,comision,propia,previo,origen) values(translate(encode(extensions.gen_random_bytes(32),'base64'),'+/=','-_'),upper(left(n,1))||substr(n,2),f,m,'Exclusiva compartida',90,co,true,p_previo,coalesce(p_origen,'')) returning * into a;
  if a.correo<>'' then perform privado.alta_correo_envia(a,'enlace'); end if;
  perform privado.avisar('duenos','Propietario publicando',a.nombre||coalesce('. '||nullif(p_previo->>'lugar',''),''));
  return jsonb_build_object('llave',a.llave,'codigo',a.codigo);
end $f$;
revoke all on function public.iniciar_alta(text,text,text,jsonb,text) from public,anon,authenticated; grant execute on function public.iniciar_alta(text,text,text,jsonb,text) to service_role;
do $$ declare d text; n text; begin
  d:=pg_get_functiondef('privado.al_firmar()'::regprocedure); n:=replace(d,'publicada=publicada or (estatus=','publicada=publicada or (not exists(select 1 from public.altas z where z.contrato_id=new.id and z.propia) and estatus='); if n=d then raise exception 'al_firmar'; end if; execute n;
  d:=pg_get_functiondef('privado.mov()'::regprocedure); n:=replace(d,$a$perform privado.anota('Preparó un enlace para el propietario',n->>'nombre','Propiedad',n->>'propiedad_id');$a$,$a$if (n->>'propia')::boolean then perform privado.anota('Comenzó a publicar su propiedad','','Propiedad','',n->>'nombre'); else perform privado.anota('Preparó un enlace para el propietario',n->>'nombre','Propiedad',n->>'propiedad_id'); end if;$a$); if n=d then raise exception 'mov'; end if; execute n;
end $$;
