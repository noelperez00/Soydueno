-- Datos de la zona por propiedad (cifra, texto y fuente), visibles en la ficha como «La zona en cifras».
alter table public.propiedades add column if not exists zona_datos jsonb not null default '[]'::jsonb;
alter table public.propiedades drop constraint if exists propiedades_zona_datos_check;
alter table public.propiedades add constraint propiedades_zona_datos_check check (jsonb_typeof(zona_datos) = 'array' and jsonb_array_length(zona_datos) <= 8);
do $$
declare d text := pg_get_viewdef('public.catalogo'::regclass, true);
begin
  if position('zona_datos' in d) = 0 then
    d := replace(d, E'revisado AS rev\n   FROM propiedades', E'revisado AS rev,\n    zona_datos AS zd\n   FROM propiedades');
    if position('zona_datos' in d) = 0 then raise exception 'no se pudo agregar zd a catalogo'; end if;
    execute 'create or replace view public.catalogo as ' || d;
  end if;
end $$;
