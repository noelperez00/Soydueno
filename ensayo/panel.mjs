const SBU='https://iupuqxexefuypcypdpil.supabase.co',K='sb_publishable_-a_BeGEWEC1lrDFfBEMSLA_6ZH1T5nn';
for(const u of ['/rest/v1/tasas_bancos?select=entidad,tipo_entidad,tasa,periodo,cantidad,deuda&moneda=in.(USD,DOP)&order=tasa.asc','/rest/v1/tasas_tipos?select=facilidad,tasa,cantidad,periodo&order=tasa.asc']){
 const r=await fetch(SBU+u,{headers:{apikey:K}});const t=await r.text();console.log(`R ${r.status} ${u.slice(9,30)} ${t.slice(0,200)}`)}
