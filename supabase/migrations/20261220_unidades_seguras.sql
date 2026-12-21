-- Guardar una ficha desde el panel ya no borra las unidades cargadas por lista (el panel solo las arma desde el editor de pisos).
do $$ declare f text := pg_get_functiondef('public.guardar_propiedad(text,jsonb,jsonb)'::regprocedure); begin
  if position('then x.unidades' in f) = 0 then
    f := replace(f, 'excluded.plan,excluded.unidades,', 'excluded.plan,case when jsonb_array_length(excluded.unidades)=0 and not (interno ? ''ed'') then x.unidades else excluded.unidades end,');
    if position('then x.unidades' in f) = 0 then raise exception 'No se encontró unidades.'; end if;
    execute f;
  end if;
end $$;

-- Cambiar el estado o el precio de las unidades desde el panel. Cuenta como disponibilidad revisada.
create or replace function public.guardar_unidades(p_id text, u jsonb) returns date
language plpgsql security definer set search_path to '' as $$
declare h date := (now() at time zone 'America/Santo_Domingo')::date; m numeric;
begin
  if not privado.es_dueno() then raise exception 'Sin permiso.'; end if;
  if jsonb_typeof(u) <> 'array' or exists (select 1 from jsonb_array_elements(u) e where coalesce(e->>'n','')='' or coalesce(e->>'s','') not in ('D','R','V') or coalesce((e->>'p')::numeric,0) <= 0) then
    raise exception 'Revise las unidades: cada una necesita nombre, precio y estado.';
  end if;
  select min((e->>'p')::numeric) into m from jsonb_array_elements(u) e where e->>'s'='D';
  update public.propiedades set unidades = u, revisado = h, precio = coalesce(m, precio) where id = p_id;
  update public.propiedades_internas set doc = coalesce(doc,'{}'::jsonb) || jsonb_build_object('rev', h) || case when m is null then '{}'::jsonb else jsonb_build_object('price', m) end where propiedad_id = p_id;
  return h;
end $$;
revoke all on function public.guardar_unidades(text,jsonb) from public, anon;
grant execute on function public.guardar_unidades(text,jsonb) to authenticated;
