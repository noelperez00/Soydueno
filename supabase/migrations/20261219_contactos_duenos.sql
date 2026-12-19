-- Dueños y constructoras: contactos internos de cada propiedad, fáciles de agregar.
-- Tipo (constructora o persona), notas, nombres siempre con mayúscula inicial y sin WhatsApp repetido.
alter table public.desarrolladores add column if not exists tipo text not null default 'constructora';
alter table public.desarrolladores add column if not exists notas text not null default '';
alter table public.desarrolladores drop constraint if exists desarrolladores_tipo_check;
alter table public.desarrolladores add constraint desarrolladores_tipo_check check (tipo in ('constructora','persona'));

-- Nombre propio: cada palabra con mayúscula inicial (sin tocar el resto, para respetar siglas como SSK); de, del, la, y… en minúscula salvo al principio.
create or replace function privado.nombre_propio(p text) returns text language plpgsql immutable set search_path to '' as $$
declare w text; r text:=''; i int:=0;
begin
  for w in select x from regexp_split_to_table(regexp_replace(btrim(coalesce(p,'')),'\s+',' ','g'),' ') x loop
    i:=i+1; if w='' then continue; end if;
    if i>1 and lower(w) in ('de','del','la','las','los','el','y','e') then r:=r||' '||lower(w);
    else r:=r||case when i>1 then ' ' else '' end||upper(left(w,1))||substr(w,2); end if;
  end loop;
  return r;
end $$;

create or replace function public.contacto_guardar(p_id uuid, p_tipo text, p_nombre text, p_contacto text, p_telefono text, p_correo text, p_notas text, p_props text[] default null)
returns uuid language plpgsql security definer set search_path to '' as $$
declare r uuid; t text:=regexp_replace(coalesce(p_telefono,''),'[^0-9]','','g'); o text; n text:=privado.nombre_propio(p_nombre);
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  if coalesce(p_tipo,'') not in ('constructora','persona') then raise exception 'Elija si es constructora o persona.'; end if;
  if char_length(n) < 2 then raise exception 'Escriba el nombre.'; end if;
  if char_length(t)=10 then t:='1'||t; end if;
  if t<>'' and char_length(t)<>11 then raise exception 'Revise el WhatsApp: debe tener 10 dígitos con el código de área.'; end if;
  select d.nombre into o from public.desarrolladores d where t<>'' and d.telefono=t and d.id is distinct from p_id limit 1;
  if o is not null then raise exception 'Ese WhatsApp ya está registrado a nombre de %.', o; end if;
  if p_id is null then
    insert into public.desarrolladores(tipo,nombre,contacto,telefono,correo,notas) values(p_tipo,n,privado.nombre_propio(p_contacto),t,lower(btrim(coalesce(p_correo,''))),btrim(coalesce(p_notas,''))) returning id into r;
  else
    update public.desarrolladores set tipo=p_tipo,nombre=n,contacto=privado.nombre_propio(p_contacto),telefono=t,correo=lower(btrim(coalesce(p_correo,''))),notas=btrim(coalesce(p_notas,'')) where id=p_id returning id into r;
    if r is null then raise exception 'Ese contacto ya no existe.'; end if;
  end if;
  if p_props is not null then
    update public.propiedades_internas set desarrollador_id=null where desarrollador_id=r and not (propiedad_id=any(p_props));
    update public.propiedades_internas set desarrollador_id=r where propiedad_id=any(p_props);
  end if;
  return r;
end $$;
revoke all on function public.contacto_guardar(uuid,text,text,text,text,text,text,text[]) from public, anon;
grant execute on function public.contacto_guardar(uuid,text,text,text,text,text,text,text[]) to authenticated;

create or replace function public.desarrolladores_lista() returns jsonb language sql stable security definer set search_path to '' as $$
  select case when privado.es_dueno() then jsonb_build_object(
    'desarrolladores',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'tipo',d.tipo,'nombre',d.nombre,'contacto',d.contacto,'telefono',d.telefono,'correo',d.correo,'notas',d.notas,'cuenta',d.usuario is not null,'invitado',d.llave is not null and d.vence>now()) order by d.nombre) from public.desarrolladores d),'[]'::jsonb),
    'propiedades',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'titulo',p.titulo,'constructora',i.constructora,'desarrollador_id',i.desarrollador_id,'estatus',p.estatus,'publicada',p.publicada,'faltan',privado.faltan(p),'beneficios',p.beneficios) order by p.titulo) from public.propiedades p join public.propiedades_internas i on i.propiedad_id=p.id where p.estatus<>'Vendida'),'[]'::jsonb),
    'cambios',coalesce((select jsonb_agg(x order by x->>'creado' desc) from (select jsonb_build_object('propiedad',c.propiedad_id,'rol',c.rol,'cambios',c.cambios,'creado',c.creado) x from public.propiedad_cambios c order by c.creado desc limit 30) s),'[]'::jsonb)) end $$;
