-- Papelera: una propiedad borrada se guarda completa (ficha pública, ficha interna, historial de precios y enlaces) y se puede recuperar.
create table if not exists privado.papelera(
  id text primary key, titulo text, prop jsonb not null, interna jsonb, hist jsonb, enlaces jsonb,
  quien uuid, borrada timestamptz not null default now());
alter table privado.papelera enable row level security;

create or replace function privado.a_papelera() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  insert into privado.papelera(id,titulo,prop,interna,hist,enlaces,quien,borrada)
  values(old.id,old.titulo,to_jsonb(old),
    (select to_jsonb(i) from public.propiedades_internas i where i.propiedad_id=old.id),
    (select jsonb_agg(to_jsonb(h)) from public.precios_historial h where h.propiedad_id=old.id),
    jsonb_build_object('contratos',(select jsonb_agg(c.id) from public.contratos c where c.propiedad_id=old.id),
                       'comisiones',(select jsonb_agg(c.id) from public.comisiones c where c.propiedad_id=old.id),
                       'altas',(select jsonb_agg(a.id) from public.altas a where a.propiedad_id=old.id)),
    auth.uid(),now())
  on conflict(id) do update set titulo=excluded.titulo,prop=excluded.prop,interna=excluded.interna,hist=excluded.hist,enlaces=excluded.enlaces,quien=excluded.quien,borrada=now();
  return old;
end $$;
drop trigger if exists papelera on public.propiedades;
create trigger papelera before delete on public.propiedades for each row execute function privado.a_papelera();

create or replace function public.papelera_lista() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'titulo',p.titulo,'zona',p.prop->>'zona','precio',p.prop->'precio','foto',p.prop->'fotos'->>0,
    'borrada',p.borrada,'quien',coalesce((select e.nombre from public.equipo e where e.id=p.quien),'')) order by p.borrada desc) from privado.papelera p),'[]'::jsonb);
end $$;

create or replace function public.papelera_recuperar(p_id text) returns void language plpgsql security definer set search_path to '' as $$
declare r privado.papelera;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  select * into r from privado.papelera where id=p_id;
  if not found then raise exception 'No está en la papelera.'; end if;
  if exists(select 1 from public.propiedades where id=p_id) then raise exception 'Ya existe una propiedad con esa dirección.'; end if;
  insert into public.propiedades select * from jsonb_populate_record(null::public.propiedades, r.prop);
  if r.interna is not null then insert into public.propiedades_internas select * from jsonb_populate_record(null::public.propiedades_internas, r.interna); end if;
  if r.hist is not null then insert into public.precios_historial overriding system value select * from jsonb_populate_recordset(null::public.precios_historial, r.hist) on conflict do nothing; end if;
  update public.contratos set propiedad_id=p_id where propiedad_id is null and id::text in (select jsonb_array_elements_text(coalesce(r.enlaces->'contratos','[]')));
  update public.comisiones set propiedad_id=p_id where propiedad_id is null and id::text in (select jsonb_array_elements_text(coalesce(r.enlaces->'comisiones','[]')));
  update public.altas set propiedad_id=p_id where propiedad_id is null and id::text in (select jsonb_array_elements_text(coalesce(r.enlaces->'altas','[]')));
  delete from privado.papelera where id=p_id;
end $$;

create or replace function public.papelera_vaciar(p_id text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  delete from privado.papelera where id=p_id;
end $$;
revoke all on function public.papelera_lista(), public.papelera_recuperar(text), public.papelera_vaciar(text) from public, anon;
grant execute on function public.papelera_lista(), public.papelera_recuperar(text), public.papelera_vaciar(text) to authenticated;
