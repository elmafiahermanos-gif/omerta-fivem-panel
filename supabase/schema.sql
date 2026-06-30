-- PAINEL FIVEM RP - BANCO SUPABASE
-- Rode este arquivo em: Supabase > SQL Editor > New query > Run

create extension if not exists "pgcrypto";

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  first_name text not null,
  last_name text not null,
  nickname text,
  role text,
  status text default 'Ativo',
  phone text,
  identity_number text,
  birth_date date,
  nationality text,
  address text,
  city text,
  recruited_by text,
  entry_date date,
  trust_level text,
  personal_balance numeric default 0,
  debts numeric default 0,
  observations text,
  face_photo_url text,
  full_body_photo_url text,
  id_front_url text,
  id_back_url text,
  fingerprint_code text,
  criminal_status text default 'Limpa'
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  member_id uuid references public.members(id) on delete cascade,
  model text not null,
  plate text,
  color text,
  image_url text,
  notes text
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  member_id uuid references public.members(id) on delete cascade,
  property_type text default 'Casa',
  address text,
  city text,
  value numeric default 0,
  notes text
);

create table if not exists public.equipment (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  member_id uuid references public.members(id) on delete cascade,
  name text not null,
  quantity integer default 1,
  category text,
  notes text
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  member_id uuid references public.members(id) on delete cascade,
  activity_date timestamptz default now(),
  type text not null,
  description text not null,
  amount numeric,
  responsible text
);

-- Segurança simples: apenas usuários logados conseguem ver e editar.
alter table public.members enable row level security;
alter table public.vehicles enable row level security;
alter table public.properties enable row level security;
alter table public.equipment enable row level security;
alter table public.activities enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'members' and policyname = 'members_authenticated_all') then
    create policy members_authenticated_all on public.members for all to authenticated using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'vehicles' and policyname = 'vehicles_authenticated_all') then
    create policy vehicles_authenticated_all on public.vehicles for all to authenticated using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'properties' and policyname = 'properties_authenticated_all') then
    create policy properties_authenticated_all on public.properties for all to authenticated using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'equipment' and policyname = 'equipment_authenticated_all') then
    create policy equipment_authenticated_all on public.equipment for all to authenticated using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'activities' and policyname = 'activities_authenticated_all') then
    create policy activities_authenticated_all on public.activities for all to authenticated using (true) with check (true);
  end if;
end $$;

-- Bucket público para imagens do painel.
-- Para uso real com dados sensíveis, troque public para false e use URLs assinadas.
insert into storage.buckets (id, name, public)
values ('member-files', 'member-files', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'member_files_authenticated_select') then
    create policy member_files_authenticated_select on storage.objects for select to authenticated using (bucket_id = 'member-files');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'member_files_authenticated_insert') then
    create policy member_files_authenticated_insert on storage.objects for insert to authenticated with check (bucket_id = 'member-files');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'member_files_authenticated_update') then
    create policy member_files_authenticated_update on storage.objects for update to authenticated using (bucket_id = 'member-files') with check (bucket_id = 'member-files');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'member_files_authenticated_delete') then
    create policy member_files_authenticated_delete on storage.objects for delete to authenticated using (bucket_id = 'member-files');
  end if;
end $$;
