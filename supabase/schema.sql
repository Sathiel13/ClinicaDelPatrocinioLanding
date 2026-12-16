-- =====================================================================
--  Clínica y Farmacia del Patrocinio — Esquema de base de datos
--  Supabase (PostgreSQL + Auth + Storage)
--
--  Idempotente: se puede ejecutar varias veces sin romper nada.
--  Aplicar con:  npm run db:schema   (usa DATABASE_URL de .env.local)
--  o pegarlo completo en Supabase > SQL Editor.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
--  Función común: mantener updated_at al día
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
--  Tablas
-- ---------------------------------------------------------------------

-- Promociones vigentes de la farmacia
create table if not exists public.promotions (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  is_active       boolean     not null default true,      -- Activa / Inactiva
  image_url       text,
  sort_order      integer     not null default 0,
  title           text        not null check (char_length(title) between 1 and 160),
  description     text,
  discount_label  text,                                    -- ej. "2x1", "-30%"
  starts_at       date,
  ends_at         date,
  constraint promotions_dates_chk check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

-- Catálogo de medicamentos destacados
create table if not exists public.medications (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  is_active       boolean     not null default true,      -- Visible
  image_url       text,
  sort_order      integer     not null default 0,
  name            text        not null check (char_length(name) between 1 and 160),
  presentation    text,                                    -- ej. "Caja con 10 tabletas, 500 mg"
  category        text,                                    -- ej. "Analgésicos"
  price           numeric(10,2) not null check (price >= 0),
  previous_price  numeric(10,2) check (previous_price is null or previous_price >= 0),
  is_featured     boolean     not null default false
);

-- Servicios médicos de la clínica
create table if not exists public.medical_services (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  is_active       boolean     not null default true,      -- Visible
  image_url       text,
  sort_order      integer     not null default 0,
  name            text        not null check (char_length(name) between 1 and 160),
  description     text,
  icon            text,                                    -- nombre de icono lucide-react, ej. "Stethoscope"
  schedule        text,                                    -- ej. "Lun a Sáb, 9:00 a 20:00"
  price_label     text                                     -- ej. "Desde $50"
);

-- Noticias y avisos
create table if not exists public.announcements (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  is_active       boolean     not null default true,      -- Publicado
  image_url       text,
  sort_order      integer     not null default 0,
  title           text        not null check (char_length(title) between 1 and 200),
  summary         text,
  content         text,
  published_at    date        not null default current_date
);

-- Índices para las consultas del sitio público
create index if not exists promotions_active_idx        on public.promotions (is_active, sort_order, ends_at);
create index if not exists medications_active_idx       on public.medications (is_active, is_featured, sort_order);
create index if not exists medications_name_idx         on public.medications (lower(name));
create index if not exists medical_services_active_idx  on public.medical_services (is_active, sort_order);
create index if not exists announcements_active_idx     on public.announcements (is_active, published_at desc);

-- Triggers updated_at
do $$
declare t text;
begin
  foreach t in array array['promotions','medications','medical_services','announcements'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
--  Row Level Security
--  - anon (público): SELECT solo de registros activos
--  - authenticated (admin): SELECT de todo + INSERT / UPDATE / DELETE
-- ---------------------------------------------------------------------
alter table public.promotions       enable row level security;
alter table public.medications      enable row level security;
alter table public.medical_services enable row level security;
alter table public.announcements    enable row level security;

-- Permisos base (RLS filtra después)
grant select on public.promotions, public.medications, public.medical_services, public.announcements to anon;
grant select, insert, update, delete on public.promotions, public.medications, public.medical_services, public.announcements to authenticated;

-- Promociones: públicas solo si están activas y dentro de vigencia
drop policy if exists "Public read active promotions" on public.promotions;
create policy "Public read active promotions" on public.promotions
  for select to anon
  using (
    is_active
    and (starts_at is null or starts_at <= current_date)
    and (ends_at   is null or ends_at   >= current_date)
  );

drop policy if exists "Public read visible medications" on public.medications;
create policy "Public read visible medications" on public.medications
  for select to anon using (is_active);

drop policy if exists "Public read visible services" on public.medical_services;
create policy "Public read visible services" on public.medical_services
  for select to anon using (is_active);

drop policy if exists "Public read published announcements" on public.announcements;
create policy "Public read published announcements" on public.announcements
  for select to anon using (is_active and published_at <= current_date);

-- Políticas de administración (usuarios autenticados)
do $$
declare t text;
begin
  foreach t in array array['promotions','medications','medical_services','announcements'] loop
    execute format('drop policy if exists "Admin select" on public.%I', t);
    execute format('drop policy if exists "Admin insert" on public.%I', t);
    execute format('drop policy if exists "Admin update" on public.%I', t);
    execute format('drop policy if exists "Admin delete" on public.%I', t);

    execute format('create policy "Admin select" on public.%I for select to authenticated using (true)', t);
    execute format('create policy "Admin insert" on public.%I for insert to authenticated with check (true)', t);
    execute format('create policy "Admin update" on public.%I for update to authenticated using (true) with check (true)', t);
    execute format('create policy "Admin delete" on public.%I for delete to authenticated using (true)', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
--  Storage: bucket público "media"
--  Lectura pública; subir / actualizar / borrar solo usuarios autenticados.
--  Rutas sugeridas: <tabla>/<uuid>.<ext>
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true,
  5242880, -- 5 MB
  array['image/jpeg','image/png','image/webp','image/avif','image/gif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Media public read"   on storage.objects;
drop policy if exists "Media admin insert"  on storage.objects;
drop policy if exists "Media admin update"  on storage.objects;
drop policy if exists "Media admin delete"  on storage.objects;

create policy "Media public read" on storage.objects
  for select to public
  using (bucket_id = 'media');

create policy "Media admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media');

create policy "Media admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

create policy "Media admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media');
