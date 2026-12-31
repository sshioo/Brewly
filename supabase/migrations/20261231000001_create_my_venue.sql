-- Brewly: alta automática. Un usuario registrado crea su negocio y queda como propietario.
-- La tabla venues sigue sin permiso INSERT: la única entrada es esta función.

-- ============================================================================
-- Verificación: los datos privados van aparte porque venues es de lectura pública.
-- Los locales sin fila aquí los creó el equipo y no necesitan revisión.
-- ============================================================================

create table if not exists public.venue_verifications (
  venue_id uuid primary key references public.venues(id) on delete cascade,
  owner_name text not null check (char_length(btrim(owner_name)) between 3 and 100),
  ruc text not null check (ruc ~ '^(10|15|16|17|20)[0-9]{9}$'),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.venue_verifications add column if not exists rejection_reason text
  check (char_length(btrim(rejection_reason)) between 3 and 300);

alter table public.venue_verifications enable row level security;
revoke all on public.venue_verifications from anon, authenticated;
grant select on public.venue_verifications to authenticated;

drop policy if exists verifications_select_owner on public.venue_verifications;
create policy verifications_select_owner
  on public.venue_verifications for select
  to authenticated
  using ((select private.is_venue_owner(venue_id)));

create or replace function private.is_venue_under_review(target_venue_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.venue_verifications
    where venue_id = target_venue_id and approved_at is null
  );
$$;

revoke all on function private.is_venue_under_review(uuid) from public;
grant execute on function private.is_venue_under_review(uuid) to authenticated, service_role;

create or replace function public.enforce_venue_review()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and private.is_venue_under_review(new.id) then
    raise exception 'Tu negocio aún no está aprobado. Podrás publicarlo cuando terminemos de verificarlo.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_venues_enforce_review on public.venues;
create trigger trg_venues_enforce_review
  before update on public.venues
  for each row when (new.is_published and not old.is_published)
  execute function public.enforce_venue_review();

-- ============================================================================
-- Equipo de Brewly: revisa los negocios desde /revision.
-- Está en private, fuera de la API: solo se añade gente desde el SQL Editor.
-- ============================================================================

create table if not exists private.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

revoke all on private.platform_admins from public, anon, authenticated;

create or replace function private.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.platform_admins where user_id = (select auth.uid()));
$$;

revoke all on function private.is_platform_admin() from public;
grant execute on function private.is_platform_admin() to authenticated, service_role;

-- Igual que en el esquema inicial, pero el equipo también puede ocultar un local rechazado.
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
    if new.is_published is distinct from old.is_published
      and not (old.is_published and private.is_platform_admin()) then
      raise exception 'Solo el propietario del local puede publicar o despublicar la tienda.';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.list_venue_reviews()
returns table (
  venue_id uuid, name text, slug text, description text, address text, phone text, is_published boolean,
  owner_name text, ruc text, email text, approved_at timestamptz, rejection_reason text, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_platform_admin() then
    raise exception 'Solo el equipo de Brewly puede revisar negocios.' using errcode = '42501';
  end if;
  return query
    select v.id, v.name::text, v.slug::text, v.description::text, v.address::text, v.phone::text, v.is_published,
      r.owner_name, r.ruc,
      (select u.email::text from public.venue_memberships m join auth.users u on u.id = m.user_id
        where m.venue_id = v.id and m.role = 'owner' order by m.created_at limit 1),
      r.approved_at, r.rejection_reason, r.created_at
    from public.venue_verifications r
    join public.venues v on v.id = r.venue_id
    order by r.created_at desc;
end;
$$;

-- Rechazar exige un motivo y oculta la tienda si estaba publicada.
create or replace function public.review_venue(p_venue_id uuid, p_approve boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_platform_admin() then
    raise exception 'Solo el equipo de Brewly puede revisar negocios.' using errcode = '42501';
  end if;
  if p_approve is null or (not p_approve and char_length(btrim(coalesce(p_reason, ''))) not between 3 and 300) then
    raise exception 'Escribe el motivo del rechazo.' using errcode = '22023';
  end if;

  update public.venue_verifications
  set approved_at = case when p_approve then now() end,
    rejection_reason = case when p_approve then null else btrim(p_reason) end
  where venue_id = p_venue_id;
  if not found then
    raise exception 'Ese negocio ya no existe.' using errcode = 'P0001';
  end if;

  if not p_approve then
    update public.venues set is_published = false where id = p_venue_id and is_published;
  end if;
end;
$$;

revoke all on function public.list_venue_reviews() from public, anon;
revoke all on function public.review_venue(uuid, boolean, text) from public, anon;
grant execute on function public.list_venue_reviews() to authenticated;
grant execute on function public.review_venue(uuid, boolean, text) to authenticated;

-- Mismo cálculo que src/lib/ruc.js: descarta números inventados, no confirma la identidad.
create or replace function private.is_valid_ruc(input text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case when input ~ '^(10|15|16|17|20)[0-9]{9}$' then
    (11 - (select sum(w * substr(input, i::integer, 1)::integer)
      from unnest(array[5,4,3,2,7,6,5,4,3,2]) with ordinality as t(w, i)) % 11) % 10
      = right(input, 1)::integer
  else false end;
$$;

-- Versión anterior, sin datos de verificación.
drop function if exists public.create_my_venue(text, text, text, text, text, jsonb, jsonb, jsonb);

create or replace function public.create_my_venue(
  p_name text,
  p_slug text,
  p_description text,
  p_address text,
  p_phone text,
  p_open_hours jsonb,
  p_theme jsonb,
  p_categories jsonb,
  p_owner_name text,
  p_ruc text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_base text := btrim(left(p_slug, 56), '-');
  v_slug text := btrim(left(p_slug, 56), '-');
  v_venue uuid := gen_random_uuid();
  v_category uuid;
  v_item record;
  v_attempt integer := 0;
begin
  if v_user is null then
    raise exception 'Inicia sesión para crear tu negocio.' using errcode = '42501';
  end if;

  -- Evita que dos envíos simultáneos del mismo usuario creen dos negocios.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));
  if exists (
    select 1 from public.venue_memberships where user_id = v_user and role = 'owner'
  ) then
    raise exception 'Tu cuenta ya tiene un negocio.' using errcode = 'P0001', hint = 'already_owner';
  end if;

  if char_length(btrim(coalesce(p_name, ''))) not between 1 and 80
    or char_length(btrim(coalesce(p_address, ''))) not between 1 and 300
    or char_length(coalesce(p_description, '')) > 300
    or coalesce(p_phone, '') !~ '^\+[0-9 ]{8,29}$'
    or char_length(btrim(coalesce(p_owner_name, ''))) not between 3 and 100
    or not private.is_valid_ruc(p_ruc)
    or pg_column_size(p_categories) > 50000
    or pg_column_size(p_open_hours) > 5000
    or pg_column_size(p_theme) > 1000 then
    raise exception 'Revisa los datos del negocio.' using errcode = '22023';
  end if;

  loop
    begin
      insert into public.venues (id, slug, name, description, address, phone, open_hours, theme)
      values (v_venue, v_slug, btrim(p_name), btrim(coalesce(p_description, '')), btrim(p_address),
        btrim(p_phone), p_open_hours, p_theme);
      exit;
    exception when unique_violation then
      v_attempt := v_attempt + 1;
      if v_attempt > 5 then raise; end if;
      v_slug := v_base || '-' || left(replace(gen_random_uuid()::text, '-', ''), 4);
    end;
  end loop;

  insert into public.venue_memberships (venue_id, user_id, role) values (v_venue, v_user, 'owner');
  insert into public.venue_verifications (venue_id, owner_name, ruc)
  values (v_venue, btrim(p_owner_name), p_ruc);

  for v_item in select value, ordinality from jsonb_array_elements(p_categories) with ordinality loop
    insert into public.categories (venue_id, name, description, sort_order)
    values (v_venue, v_item.value->>'name', coalesce(v_item.value->>'description', ''), v_item.ordinality)
    returning id into v_category;

    insert into public.products (venue_id, category_id, name, description, price_cents, image_alt, sort_order)
    select v_venue, v_category, p.value->>'name', coalesce(p.value->>'description', ''),
      (p.value->>'priceCents')::integer, p.value->>'name', p.ordinality
    from jsonb_array_elements(v_item.value->'products') with ordinality as p;
  end loop;

  return v_slug;
end;
$$;

revoke all on function public.create_my_venue(text, text, text, text, text, jsonb, jsonb, jsonb, text, text) from public, anon;
grant execute on function public.create_my_venue(text, text, text, text, text, jsonb, jsonb, jsonb, text, text) to authenticated;
