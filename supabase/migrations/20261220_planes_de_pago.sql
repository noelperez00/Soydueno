-- Planes de pago tomados de la forma de pago de cada proyecto (separación, firma, inicial). Meses 0 = cuotas hasta la entrega.
update public.propiedades p set plan=jsonb_build_object('reserva',v.res,'firma',v.fir,'obra',v.ini-v.fir,'meses',0)
from (values ('murena-residences',5000,0,25),('vera-condos',5000,0,30),('siena',5000,10,45),('residenza',4000,0,30),('solengo',10000,0,20)) v(id,res,fir,ini)
where p.id=v.id and p.plan is null;
