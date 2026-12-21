-- Propiedades que se venden en pesos: el precio fijo queda en precio_rd (RD$).
alter table public.propiedades add column if not exists precio_rd numeric(16,2) check (precio_rd is null or precio_rd > 0);

create or replace function privado.precio_historial() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  -- En las propiedades en pesos, un cambio de tasa no es un cambio de precio.
  if tg_op='UPDATE' and new.precio_rd is not null and new.precio_rd is not distinct from old.precio_rd then return new; end if;
  if coalesce(new.precio,0)>0 and (tg_op='INSERT' or new.precio is distinct from old.precio) then
    insert into public.precios_historial(propiedad_id,precio) values(new.id,round(new.precio,2));
  end if;
  return new;
exception when others then return new;
end $$;

-- Una propiedad en pesos se publica con su precio en pesos; el equivalente en dólares lo calcula la página con la tasa del día.
alter table public.propiedades drop constraint propiedades_precio_check;
alter table public.propiedades add constraint propiedades_precio_check check (precio >= 0 and (precio > 0 or coalesce(precio_rd,0) > 0 or not publicada or consultar));

-- El catálogo publica el precio en pesos (prd) al final, sin tocar las demás columnas.
do $$
declare d text := pg_get_viewdef('public.catalogo'::regclass, true);
begin
  if position(' AS prd' in d) = 0 then
    d := replace(d, 'zona_datos AS zd', 'zona_datos AS zd, CASE WHEN consultar THEN NULL::numeric ELSE precio_rd END AS prd');
    execute 'create or replace view public.catalogo as ' || rtrim(d, '; ');
  end if;
end $$;
