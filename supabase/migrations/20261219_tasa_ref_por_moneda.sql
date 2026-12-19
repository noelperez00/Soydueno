-- La tasa de referencia sigue la moneda, igual que la página: dólares (USD) o pesos (RD → DOP).
-- privado.tasa_ref(p_moneda) reemplaza a la versión sin moneda; privado.cuota_revisa usa la moneda de cada alerta.
drop function if exists privado.tasa_ref();
create or replace function privado.tasa_ref(p_moneda text default 'USD') returns numeric language sql stable security definer set search_path to '' as $$
  select coalesce((select round(sum(tasa*deuda)/nullif(sum(deuda),0),2) from public.tasas_bancos where moneda=case when p_moneda in ('RD','DOP') then 'DOP' else 'USD' end),
                  (select round(sum(tasa*deuda)/nullif(sum(deuda),0),2) from public.tasas_bancos where moneda='TODAS'),11.40)
$$;
-- (privado.cuota_revisa: ver la migración aplicada «tasa_ref_por_moneda»; calcula t:=privado.tasa_ref(a.moneda) por alerta.)
