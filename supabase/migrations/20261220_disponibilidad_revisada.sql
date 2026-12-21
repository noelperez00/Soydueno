-- Fecha en que Soy Dueño confirmó con el constructor o el dueño que la disponibilidad sigue igual.
alter table public.propiedades add column if not exists revisado date;

do $$ declare v text := pg_get_viewdef('public.catalogo'); begin
  if position('AS rev' in v) = 0 then
    v := replace(v, 'AS cats' || chr(10) || '   FROM propiedades', 'AS cats, revisado AS rev' || chr(10) || '   FROM propiedades');
    if position('AS rev' in v) = 0 then raise exception 'No se encontró el final de la vista.'; end if;
    execute 'create or replace view public.catalogo as ' || v;
  end if;
end $$;

-- Un toque desde el panel: «Sigue igual». Solo el dueño de la plataforma.
create or replace function public.marcar_revisada(p_id text) returns date
language plpgsql security definer set search_path to '' as $$
declare h date := (now() at time zone 'America/Santo_Domingo')::date;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  update public.propiedades set revisado = h where id = p_id;
  update public.propiedades_internas set doc = coalesce(doc,'{}'::jsonb) || jsonb_build_object('rev', h) where propiedad_id = p_id;
  return h;
end $$;
revoke all on function public.marcar_revisada(text) from public, anon;
grant execute on function public.marcar_revisada(text) to authenticated;

-- Las listas de RYR y el brochure de Ri Residences llegaron el 20 de diciembre de 2026.
update public.propiedades set revisado = date '2026-12-20' where id in ('siena','murena-residences','residenza','solengo','vera-condos','ri-residences');
update public.propiedades_internas set doc = doc || '{"rev":"2026-12-20"}'::jsonb where propiedad_id in ('siena','murena-residences','residenza','solengo','vera-condos','ri-residences');
