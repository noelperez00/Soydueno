-- Eventos de analítica de la página pública (anónimos: sin nombre, teléfono ni IP).
create table if not exists public.eventos_web(
  id bigint generated always as identity primary key,
  sesion text not null,
  evento text not null check (evento in ('cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado')),
  propiedad_id text not null default '',
  datos jsonb not null default '{}'::jsonb check (pg_column_size(datos)<=600),
  origen text not null default 'Directo',
  creado timestamptz not null default now()
);
create index if not exists eventos_web_creado on public.eventos_web(creado desc);
create index if not exists eventos_web_sesion on public.eventos_web(sesion,creado desc);
alter table public.eventos_web enable row level security;
drop policy if exists ver on public.eventos_web;
create policy ver on public.eventos_web for select to authenticated using ((select privado.es_dueno()));
revoke all on public.eventos_web from anon, authenticated;
grant select on public.eventos_web to authenticated;

create or replace function public.registrar_evento(p_sesion text, p_evento text, p_propiedad text, p_datos jsonb, p_origen text)
returns void language plpgsql security definer set search_path='' as $$
declare d jsonb:='{}'::jsonb; k text; v jsonb; i text:='';
begin
  if p_sesion is null or p_sesion !~ '^[a-z0-9]{12,40}$' or p_evento not in ('cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado') then raise exception 'Evento no válido.'; end if;
  -- Solo claves conocidas, valores cortos.
  for k,v in select * from jsonb_each(coalesce(p_datos,'{}'::jsonb)) loop
    if k in ('cuota','inicial','plazo','moneda','resultados','alquiler','tasa','motivo','lugar') and jsonb_typeof(v) in ('number','string') and length(v::text)<=40 then d:=d||jsonb_build_object(k,v); end if;
  end loop;
  select x.id into i from public.propiedades x where x.id=p_propiedad and x.publicada; i:=coalesce(i,'');
  perform pg_advisory_xact_lock(7303);
  if (select count(*) from public.eventos_web where creado>now()-interval '1 hour')>=20000
     or (select count(*) from public.eventos_web where sesion=p_sesion and creado>now()-interval '1 hour')>=120 then return; end if;
  insert into public.eventos_web(sesion,evento,propiedad_id,datos,origen)
  values(p_sesion,p_evento,i,d,case when p_origen in ('Instagram','Facebook','TikTok','Google','WhatsApp','YouTube') then p_origen else 'Directo' end);
end $$;
revoke all on function public.registrar_evento(text,text,text,jsonb,text) from public;
grant execute on function public.registrar_evento(text,text,text,jsonb,text) to anon, service_role;

-- Resumen para el panel (solo administración).
create or replace function public.resumen_eventos(p_dias int default 30)
returns table(evento text, total bigint, sesiones bigint, ultimos7 bigint) language sql security definer set search_path='' as $$
  select e.evento, count(*), count(distinct e.sesion), count(*) filter (where e.creado>now()-interval '7 days')
  from public.eventos_web e
  where (select privado.es_dueno()) and e.creado>now()-make_interval(days=>least(greatest(p_dias,1),365))
  group by e.evento order by 2 desc
$$;
revoke all on function public.resumen_eventos(int) from public;
grant execute on function public.resumen_eventos(int) to authenticated;
