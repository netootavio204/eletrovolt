create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  company_name text,
  responsible_name text,
  phone text,
  email text,
  document text,
  address text,
  city text,
  state text,
  zip_code text,
  logo_url text,
  default_payment_terms text,
  default_quote_validity_days integer default 15,
  default_footer_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  document text,
  phone text,
  email text,
  address text,
  city text,
  state text,
  zip_code text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clients_contact_check check (phone is not null or email is not null)
);

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.service_categories(id) on delete set null,
  name text not null,
  description text,
  charge_type text not null check (charge_type in ('square_meter', 'linear_meter', 'unit', 'daily', 'manual')),
  unit_label text,
  unit_price numeric(12, 2) not null default 0 check (unit_price >= 0),
  material_included boolean not null default false,
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete restrict,
  quote_number text not null,
  title text not null,
  description text,
  work_address text,
  issue_date date not null default current_date,
  valid_until date,
  estimated_start_date date,
  estimated_duration text,
  payment_terms text,
  client_notes text,
  internal_notes text,
  status text not null default 'draft' check (status in ('draft', 'sent', 'under_review', 'approved', 'rejected', 'cancelled', 'converted')),
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  discount_type text check (discount_type in ('fixed', 'percent') or discount_type is null),
  discount_value numeric(12, 2) not null default 0 check (discount_value >= 0),
  discount_amount numeric(12, 2) not null default 0 check (discount_amount >= 0),
  surcharge_type text check (surcharge_type in ('fixed', 'percent') or surcharge_type is null),
  surcharge_value numeric(12, 2) not null default 0 check (surcharge_value >= 0),
  surcharge_amount numeric(12, 2) not null default 0 check (surcharge_amount >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  approved_at timestamptz,
  rejected_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, quote_number)
);

create table if not exists public.quote_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  category_id uuid references public.service_categories(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  environment text,
  description text not null,
  charge_type text not null check (charge_type in ('square_meter', 'linear_meter', 'unit', 'daily', 'manual')),
  quantity numeric(12, 2) not null default 1 check (quantity >= 0),
  unit_price numeric(12, 2) not null default 0 check (unit_price >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  material_included boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.work_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid references public.quotes(id) on delete set null,
  client_id uuid not null references public.clients(id) on delete restrict,
  work_order_number text not null,
  title text not null,
  description text,
  work_address text,
  planned_start_date date,
  planned_end_date date,
  real_start_date date,
  real_end_date date,
  responsible_name text,
  team_notes text,
  status text not null default 'open' check (status in ('open', 'scheduled', 'in_progress', 'paused', 'finished', 'cancelled')),
  client_notes text,
  internal_notes text,
  total numeric(12, 2) not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, work_order_number)
);

create table if not exists public.work_order_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  work_order_id uuid not null references public.work_orders(id) on delete cascade,
  quote_item_id uuid references public.quote_items(id) on delete set null,
  category_id uuid references public.service_categories(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  environment text,
  description text not null,
  charge_type text not null check (charge_type in ('square_meter', 'linear_meter', 'unit', 'daily', 'manual')),
  quantity numeric(12, 2) not null default 1 check (quantity >= 0),
  unit_price numeric(12, 2) not null default 0 check (unit_price >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  material_included boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  related_type text not null check (related_type in ('quote', 'work_order')),
  related_id uuid not null,
  document_type text not null check (document_type in ('quote_pdf', 'work_order_pdf')),
  file_url text,
  file_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.document_counters (
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('quote', 'work_order')),
  last_number integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, document_type)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.next_document_number(p_document_type text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next integer;
  v_prefix text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if p_document_type not in ('quote', 'work_order') then
    raise exception 'invalid document type';
  end if;

  v_prefix := case
    when p_document_type = 'quote' then 'ORC'
    when p_document_type = 'work_order' then 'OS'
  end;

  insert into public.document_counters (user_id, document_type, last_number)
  values (auth.uid(), p_document_type, 1)
  on conflict (user_id, document_type)
  do update set
    last_number = public.document_counters.last_number + 1,
    updated_at = now()
  returning last_number into v_next;

  return v_prefix || '-' || lpad(v_next::text, 6, '0');
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email))
  on conflict (user_id) do nothing;

  insert into public.company_settings (
    user_id,
    company_name,
    responsible_name,
    email,
    default_quote_validity_days,
    default_payment_terms,
    default_footer_text
  )
  values (
    new.id,
    'Minha Empresa de Pintura',
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    15,
    'Condicoes de pagamento a combinar.',
    'Obrigado pela preferencia.'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists set_company_settings_updated_at on public.company_settings;
create trigger set_company_settings_updated_at before update on public.company_settings for each row execute function public.set_updated_at();
drop trigger if exists set_clients_updated_at on public.clients;
create trigger set_clients_updated_at before update on public.clients for each row execute function public.set_updated_at();
drop trigger if exists set_service_categories_updated_at on public.service_categories;
create trigger set_service_categories_updated_at before update on public.service_categories for each row execute function public.set_updated_at();
drop trigger if exists set_services_updated_at on public.services;
create trigger set_services_updated_at before update on public.services for each row execute function public.set_updated_at();
drop trigger if exists set_quotes_updated_at on public.quotes;
create trigger set_quotes_updated_at before update on public.quotes for each row execute function public.set_updated_at();
drop trigger if exists set_quote_items_updated_at on public.quote_items;
create trigger set_quote_items_updated_at before update on public.quote_items for each row execute function public.set_updated_at();
drop trigger if exists set_work_orders_updated_at on public.work_orders;
create trigger set_work_orders_updated_at before update on public.work_orders for each row execute function public.set_updated_at();
drop trigger if exists set_work_order_items_updated_at on public.work_order_items;
create trigger set_work_order_items_updated_at before update on public.work_order_items for each row execute function public.set_updated_at();
drop trigger if exists set_document_counters_updated_at on public.document_counters;
create trigger set_document_counters_updated_at before update on public.document_counters for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.company_settings enable row level security;
alter table public.clients enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.work_orders enable row level security;
alter table public.work_order_items enable row level security;
alter table public.documents enable row level security;
alter table public.document_counters enable row level security;

do $$
declare
  table_name text;
  policy_action text;
  policy_name text;
begin
  foreach table_name in array array[
    'profiles',
    'company_settings',
    'clients',
    'service_categories',
    'services',
    'quotes',
    'quote_items',
    'work_orders',
    'work_order_items',
    'documents',
    'document_counters'
  ]
  loop
    foreach policy_action in array array['select', 'insert', 'update', 'delete']
    loop
      policy_name := 'Users can ' || policy_action || ' own ' || table_name;
      execute format('drop policy if exists %I on public.%I', policy_name, table_name);

      if policy_action = 'select' then
        execute format('create policy %I on public.%I for select using (auth.uid() = user_id)', policy_name, table_name);
      elsif policy_action = 'insert' then
        execute format('create policy %I on public.%I for insert with check (auth.uid() = user_id)', policy_name, table_name);
      elsif policy_action = 'update' then
        execute format('create policy %I on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', policy_name, table_name);
      elsif policy_action = 'delete' then
        execute format('create policy %I on public.%I for delete using (auth.uid() = user_id)', policy_name, table_name);
      end if;
    end loop;
  end loop;
end;
$$;

create index if not exists idx_clients_user_id on public.clients(user_id);
create index if not exists idx_clients_name on public.clients(name);
create index if not exists idx_service_categories_user_id on public.service_categories(user_id);
create index if not exists idx_services_user_id on public.services(user_id);
create index if not exists idx_services_category_id on public.services(category_id);
create index if not exists idx_quotes_user_id on public.quotes(user_id);
create index if not exists idx_quotes_client_id on public.quotes(client_id);
create index if not exists idx_quotes_status on public.quotes(status);
create index if not exists idx_quote_items_quote_id on public.quote_items(quote_id);
create index if not exists idx_work_orders_user_id on public.work_orders(user_id);
create index if not exists idx_work_orders_client_id on public.work_orders(client_id);
create index if not exists idx_work_orders_status on public.work_orders(status);
create index if not exists idx_work_order_items_work_order_id on public.work_order_items(work_order_id);
create index if not exists idx_documents_user_id on public.documents(user_id);
create index if not exists idx_documents_related on public.documents(related_type, related_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('company-assets', 'company-assets', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']),
  ('generated-documents', 'generated-documents', false, 10485760, array['application/pdf']),
  ('work-photos', 'work-photos', false, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can select own storage objects" on storage.objects;
drop policy if exists "Users can insert own storage objects" on storage.objects;
drop policy if exists "Users can update own storage objects" on storage.objects;
drop policy if exists "Users can delete own storage objects" on storage.objects;

create policy "Users can select own storage objects"
on storage.objects for select
using (
  bucket_id in ('company-assets', 'generated-documents', 'work-photos')
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can insert own storage objects"
on storage.objects for insert
with check (
  bucket_id in ('company-assets', 'generated-documents', 'work-photos')
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can update own storage objects"
on storage.objects for update
using (
  bucket_id in ('company-assets', 'generated-documents', 'work-photos')
  and auth.uid()::text = (storage.foldername(name))[1]
)
with check (
  bucket_id in ('company-assets', 'generated-documents', 'work-photos')
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "Users can delete own storage objects"
on storage.objects for delete
using (
  bucket_id in ('company-assets', 'generated-documents', 'work-photos')
  and auth.uid()::text = (storage.foldername(name))[1]
);
