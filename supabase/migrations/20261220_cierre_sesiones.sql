-- Cierra en el servidor las sesiones sin uso: 12 horas para el equipo (panel) y 30 días para los demás. Corre cada hora.
create or replace function privado.cierra_sesiones() returns integer language plpgsql security definer set search_path to '' as $$
declare n integer;
begin
  with u as (select s.id, s.user_id, greatest(s.created_at, coalesce(s.updated_at,s.created_at), coalesce(s.refreshed_at::timestamptz,s.created_at),
      coalesce((select max(r.updated_at) from auth.refresh_tokens r where r.session_id=s.id), s.created_at)) ult from auth.sessions s)
  delete from auth.sessions s using u where s.id=u.id and ((u.user_id in (select e.id from public.equipo e) and u.ult<now()-interval '12 hours') or u.ult<now()-interval '30 days');
  get diagnostics n = row_count; return n;
end $$;
revoke all on function privado.cierra_sesiones() from public, anon, authenticated;
select cron.schedule('cierra-sesiones', '23 * * * *', 'select privado.cierra_sesiones()');
