-- El correo del propietario abre directo: quien lo recibe ya demostró que es su buzón.
create or replace function privado.contrato_correo(c public.contratos) returns jsonb language sql stable security definer set search_path='' as $f$
  select jsonb_build_object('nombre',c.propietario,'llave',c.llave,'codigo',(select nullif(codigo,'') from public.altas where contrato_id=c.id limit 1),'numero','SD-'||extract(year from c.creado at time zone 'UTC')||'-'||lpad(c.numero::text,4,'0'),'precio',c.precio,'comision',c.comision,'tipo',c.tipo,'dias',c.dias,'fin',c.fin,'firmado',(c.firmado at time zone 'America/Santo_Domingo')::date)
    ||coalesce(privado.prop_correo(c.propiedad_id),jsonb_build_object('propiedad',c.propiedad)) $f$;
create or replace function privado.alta_correo_envia(a public.altas,p_que text) returns void language plpgsql security definer set search_path='' as $f$
begin
  if p_que='codigo' then perform privado.correo('codigo',a.correo,jsonb_build_object('nombre',a.nombre,'codigo',a.codigo),'codigo:'||a.id||':'||a.codigo||':'||to_char(now(),'YYYYMMDDHH24MI'));
  else perform privado.correo(p_que,a.correo,jsonb_build_object('nombre',a.nombre,'llave',a.llave,'codigo',a.codigo,'comision',a.comision,'tipo',a.tipo,'dias',a.dias,'vence',(a.vence at time zone 'America/Santo_Domingo')::date)||coalesce(privado.prop_correo(a.propiedad_id),'{}'::jsonb),p_que||':'||a.id||case when p_que='enlace' then ':'||to_char(now(),'YYYYMMDDHH24MI') else '' end); end if;
end $f$;
