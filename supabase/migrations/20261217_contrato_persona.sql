-- Si el contrato sale a nombre de una persona, no se menciona representante.
do $$ declare f record; d text; n text; begin
  for f in select p.oid,p.proname from pg_proc p join pg_namespace s on s.oid=p.pronamespace where s.nspname='public' and p.proname in ('alta_completar','crear_contrato') loop
    d:=pg_get_functiondef(f.oid);
    n:=replace(d,$a$||', representada por '||(e->>'rep')||'.'$a$,$a$||case when e->>'rep'=e->>'legal' then '.' else ', representada por '||(e->>'rep')||'.' end$a$);
    if n=d then raise exception 'Sin cambio en %',f.proname; end if; execute n;
  end loop; end $$;
