-- Opiniones de clientes: el dueño las agrega en el panel; la página lee solo las publicadas.
create table if not exists public.resenas(id uuid primary key default gen_random_uuid(),nombre text not null,texto text not null,estrellas smallint not null check (estrellas between 1 and 5),fecha date not null default current_date,publicada boolean not null default true,creado timestamptz not null default now());
alter table public.resenas enable row level security;
create policy resenas_dueno on public.resenas for all to authenticated using ((select privado.es_dueno())) with check ((select privado.es_dueno()));
create or replace view public.resenas_publicas as select id,nombre,texto,estrellas,fecha from public.resenas where publicada;
alter table public.ajustes add column if not exists resena_url text;
