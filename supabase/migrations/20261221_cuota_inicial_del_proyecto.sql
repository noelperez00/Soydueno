-- Alertas por cuota: el inicial que se usa es el mayor entre el del comprador y el que exige el plan del proyecto (firma + obra).
do $$
declare d text := pg_get_functiondef('privado.cuota_revisa'::regproc);
begin
  if position('plan' in d) = 0 then
    d := replace(d, 'i:=case when a.inicial_monto>0 then least(a.inicial_monto,new.precio) else new.precio*a.inicial/100 end;',
      'i:=greatest(case when a.inicial_monto>0 then least(a.inicial_monto,new.precio) else new.precio*a.inicial/100 end, new.precio*(case when coalesce((new.plan->>''firma'')::numeric,0)+coalesce((new.plan->>''obra'')::numeric,0) between 1 and 99 then coalesce((new.plan->>''firma'')::numeric,0)+coalesce((new.plan->>''obra'')::numeric,0) else 0 end)/100); -- el inicial del proyecto es el mínimo');
    if position('plan' in d) = 0 then raise exception 'no se pudo cambiar cuota_revisa'; end if;
    execute d;
  end if;
end $$;
