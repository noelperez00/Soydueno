-- Compartir propiedades: se registra cuántas veces se comparte y por qué medio (WhatsApp, enlace copiado u otras apps).
alter table public.eventos_web drop constraint eventos_web_evento_check;
alter table public.eventos_web add constraint eventos_web_evento_check check (evento = any (array['cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado','propiedad_compartida']));
CREATE OR REPLACE FUNCTION public.registrar_evento(p_sesion text, p_evento text, p_propiedad text, p_datos jsonb, p_origen text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare d jsonb:='{}'::jsonb; k text; v jsonb; i text:='';
begin
  if p_sesion is null or p_sesion !~ '^[a-z0-9]{12,40}$' or p_evento not in ('cuota_filtro_usado','simulador_inicial_cambio','desbloquear_detalle_lead','whatsapp_cta_click','alquiler_comparado','propiedad_compartida') then raise exception 'Evento no válido.'; end if;
  for k,v in select * from jsonb_each(coalesce(p_datos,'{}'::jsonb)) loop
    if k in ('cuota','inicial','plazo','moneda','resultados','alquiler','tasa','motivo','lugar','medio','cantidad') and jsonb_typeof(v) in ('number','string') and length(v::text)<=40 then d:=d||jsonb_build_object(k,v); end if;
  end loop;
  select x.id into i from public.propiedades x where x.id=p_propiedad and x.publicada; i:=coalesce(i,'');
  perform pg_advisory_xact_lock(7303);
  if (select count(*) from public.eventos_web where creado>now()-interval '1 hour')>=20000
     or (select count(*) from public.eventos_web where sesion=p_sesion and creado>now()-interval '1 hour')>=120 then return; end if;
  insert into public.eventos_web(sesion,evento,propiedad_id,datos,origen)
  values(p_sesion,p_evento,i,d,case when p_origen in ('Instagram','Facebook','TikTok','Google','WhatsApp','YouTube') then p_origen else 'Directo' end);
end $function$;
