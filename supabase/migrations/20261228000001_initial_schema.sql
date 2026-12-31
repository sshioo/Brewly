-- Brewly: esquema multi-cafetería y políticas RLS iniciales
-- Diseñado desde el inicio con venue_id, esquema privado para helpers SECURITY DEFINER
-- y aislamiento estricto por membresía.

create extension if not exists pgcrypto;

-- Esquema no expuesto por la Data API para helpers internos de autorización
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-- ============================================================================
-- Funciones utilitarias (search_path vacío para evitar hijacking)
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.try_parse_uuid(input text)
returns uuid
language plpgsql
immutable
strict
security invoker
set search_path = ''
as $$
begin
  return input::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

-- ============================================================================
-- Tablas
-- ============================================================================

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (char_length(slug) between 3 and 64 and slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) > 0),
  description text not null default '',
  logo_path text,
  hero_path text,
  address text,
  phone text,
  email text,
  instagram text,
  website text,
  timezone text not null default 'America/Lima',
  currency text not null default 'PEN' check (currency ~ '^[A-Z]{3}$'),
  locale text not null default 'es-PE',
  open_hours jsonb not null default '[]'::jsonb
    check (jsonb_typeof(open_hours) = 'array'),
  theme jsonb not null default '{"primary":"#5a3a24","accent":"#c48a3a","background":"#fbf8f4"}'::jsonb
    check (jsonb_typeof(theme) = 'object'),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.venue_memberships (
  venue_id uuid not null references public.venues(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  primary key (venue_id, user_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (venue_id, id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues(id) on delete cascade,
  category_id uuid not null,
  name text not null check (char_length(btrim(name)) > 0),
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  image_path text,
  image_alt text not null default '',
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_category_same_venue_fk
    foreign key (venue_id, category_id)
    references public.categories(venue_id, id)
    on delete restrict
);

create index if not exists idx_venue_memberships_user on public.venue_memberships(user_id);
create index if not exists idx_categories_venue_sort on public.categories(venue_id, sort_order, name);
create index if not exists idx_products_venue_category_sort on public.products(venue_id, category_id, sort_order, name);

-- ============================================================================
-- Helpers de autorización en esquema private (no expuestos en PostgREST)
-- ============================================================================

create or replace function private.is_venue_member(target_venue_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and target_venue_id is not null
    and exists (
      select 1
      from public.venue_memberships m
      where m.venue_id = target_venue_id
        and m.user_id = (select auth.uid())
    );
$$;

create or replace function private.is_venue_owner(target_venue_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and target_venue_id is not null
    and exists (
      select 1
      from public.venue_memberships m
      where m.venue_id = target_venue_id
        and m.user_id = (select auth.uid())
        and m.role = 'owner'
    );
$$;

revoke all on function private.is_venue_member(uuid) from public;
revoke all on function private.is_venue_owner(uuid) from public;
grant execute on function private.is_venue_member(uuid) to authenticated, service_role;
grant execute on function private.is_venue_owner(uuid) to authenticated, service_role;
grant execute on function public.try_parse_uuid(text) to anon, authenticated, service_role;

-- ============================================================================
-- Triggers de integridad y actualización de marcas de tiempo
-- ============================================================================

drop trigger if exists trg_venues_updated_at on public.venues;
create trigger trg_venues_updated_at
  before update on public.venues
  for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Impide que un editor cambie id, slug o estado de publicación.
-- Solo un owner (o service_role/SQL administrativo sin auth.uid()) puede hacerlo.
create or replace function public.enforce_venue_update_permissions()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'No está permitido cambiar el id de un local.';
  end if;

  if (select auth.uid()) is not null and not private.is_venue_owner(old.id) then
    if new.slug is distinct from old.slug then
      raise exception 'Solo el propietario del local puede cambiar el slug.';
    end if;
    if new.is_published is distinct from old.is_published then
      raise exception 'Solo el propietario del local puede publicar o despublicar la tienda.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_venues_enforce_update on public.venues;
create trigger trg_venues_enforce_update
  before update on public.venues
  for each row execute function public.enforce_venue_update_permissions();

-- Impide mover categorías o productos a otro local.
create or replace function public.prevent_venue_id_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.venue_id is distinct from old.venue_id then
    raise exception 'No está permitido mover registros entre locales.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_categories_immutable_venue on public.categories;
create trigger trg_categories_immutable_venue
  before update on public.categories
  for each row execute function public.prevent_venue_id_change();

drop trigger if exists trg_products_immutable_venue on public.products;
create trigger trg_products_immutable_venue
  before update on public.products
  for each row execute function public.prevent_venue_id_change();

-- ============================================================================
-- Permisos explícitos de Data API (defensa en profundidad junto con RLS)
-- ============================================================================

revoke all on public.venues, public.venue_memberships, public.categories, public.products from anon, authenticated;

grant select on public.venues, public.categories, public.products to anon;

grant select, update, delete on public.venues to authenticated;
grant select, insert, update, delete on public.venue_memberships to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.products to authenticated;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.venues enable row level security;
alter table public.venue_memberships enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;

-- Limpieza idempotente de políticas
drop policy if exists venues_select_anon on public.venues;
drop policy if exists venues_select_authenticated on public.venues;
drop policy if exists venues_update_member on public.venues;
drop policy if exists venues_delete_owner on public.venues;

drop policy if exists memberships_select_self_or_owner on public.venue_memberships;
drop policy if exists memberships_insert_owner on public.venue_memberships;
drop policy if exists memberships_update_owner on public.venue_memberships;
drop policy if exists memberships_delete_owner on public.venue_memberships;

drop policy if exists categories_select_anon on public.categories;
drop policy if exists categories_select_authenticated on public.categories;
drop policy if exists categories_insert_member on public.categories;
drop policy if exists categories_update_member on public.categories;
drop policy if exists categories_delete_member on public.categories;

drop policy if exists products_select_anon on public.products;
drop policy if exists products_select_authenticated on public.products;
drop policy if exists products_insert_member on public.products;
drop policy if exists products_update_member on public.products;
drop policy if exists products_delete_member on public.products;

-- --- venues ---
-- Sin permiso INSERT para anon/authenticated: el alta de locales es asistida (service_role / admin SQL).
create policy venues_select_anon
  on public.venues for select
  to anon
  using (is_published = true);

create policy venues_select_authenticated
  on public.venues for select
  to authenticated
  using (is_published = true or (select private.is_venue_member(id)));

create policy venues_update_member
  on public.venues for update
  to authenticated
  using ((select private.is_venue_member(id)))
  with check ((select private.is_venue_member(id)));

create policy venues_delete_owner
  on public.venues for delete
  to authenticated
  using ((select private.is_venue_owner(id)));

-- --- venue_memberships ---
create policy memberships_select_self_or_owner
  on public.venue_memberships for select
  to authenticated
  using (user_id = (select auth.uid()) or (select private.is_venue_owner(venue_id)));

create policy memberships_insert_owner
  on public.venue_memberships for insert
  to authenticated
  with check ((select private.is_venue_owner(venue_id)));

create policy memberships_update_owner
  on public.venue_memberships for update
  to authenticated
  using ((select private.is_venue_owner(venue_id)))
  with check ((select private.is_venue_owner(venue_id)));

create policy memberships_delete_owner
  on public.venue_memberships for delete
  to authenticated
  using ((select private.is_venue_owner(venue_id)));

-- --- categories ---
create policy categories_select_anon
  on public.categories for select
  to anon
  using (
    is_active = true
    and exists (
      select 1 from public.venues v
      where v.id = venue_id
        and v.is_published = true
    )
  );

create policy categories_select_authenticated
  on public.categories for select
  to authenticated
  using (
    (select private.is_venue_member(venue_id))
    or (
      is_active = true
      and exists (
        select 1 from public.venues v
        where v.id = venue_id
          and v.is_published = true
      )
    )
  );

create policy categories_insert_member
  on public.categories for insert
  to authenticated
  with check ((select private.is_venue_member(venue_id)));

create policy categories_update_member
  on public.categories for update
  to authenticated
  using ((select private.is_venue_member(venue_id)))
  with check ((select private.is_venue_member(venue_id)));

create policy categories_delete_member
  on public.categories for delete
  to authenticated
  using ((select private.is_venue_member(venue_id)));

-- --- products ---
create policy products_select_anon
  on public.products for select
  to anon
  using (
    is_available = true
    and exists (
      select 1 from public.venues v
      where v.id = venue_id
        and v.is_published = true
    )
    and exists (
      select 1 from public.categories c
      where c.id = category_id
        and c.venue_id = products.venue_id
        and c.is_active = true
    )
  );

create policy products_select_authenticated
  on public.products for select
  to authenticated
  using (
    (select private.is_venue_member(venue_id))
    or (
      is_available = true
      and exists (
        select 1 from public.venues v
        where v.id = venue_id
          and v.is_published = true
      )
      and exists (
        select 1 from public.categories c
        where c.id = category_id
          and c.venue_id = products.venue_id
          and c.is_active = true
      )
    )
  );

create policy products_insert_member
  on public.products for insert
  to authenticated
  with check ((select private.is_venue_member(venue_id)));

create policy products_update_member
  on public.products for update
  to authenticated
  using ((select private.is_venue_member(venue_id)))
  with check ((select private.is_venue_member(venue_id)));

create policy products_delete_member
  on public.products for delete
  to authenticated
  using ((select private.is_venue_member(venue_id)));
