-- Brewly: límites de uso por negocio y revisión de la web y el Instagram.
-- Un dueño registrado no puede llenar la base o el almacenamiento, ni cambiar sus enlaces sin que se revisen.

-- ============================================================================
-- Un negocio por cuenta. El panel no borra negocios ni cambia miembros: hacerlo por la API
-- permitía soltar el negocio y crear otro sin fin. Lo hace el equipo desde el SQL Editor.
-- ============================================================================

revoke delete on public.venues from authenticated;
revoke insert, update, delete on public.venue_memberships from authenticated;

-- ============================================================================
-- Cantidad de categorías, productos y fotos
-- ============================================================================

create or replace function private.enforce_row_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer := tg_argv[0]::integer;
  v_count integer;
begin
  -- Sin esto, varios envíos a la vez pasarían el límite.
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || new.venue_id::text, 0));
  execute format('select count(*) from public.%I where venue_id = $1', tg_table_name) into v_count using new.venue_id;
  if v_count >= v_limit then
    raise exception 'Llegaste al máximo de % %. Elimina lo que ya no uses para agregar más.', v_limit, tg_argv[1];
  end if;
  return new;
end;
$$;

revoke all on function private.enforce_row_limit() from public;

drop trigger if exists trg_categories_limit on public.categories;
create trigger trg_categories_limit
  before insert on public.categories
  for each row execute function private.enforce_row_limit('40', 'categorías');

drop trigger if exists trg_products_limit on public.products;
create trigger trg_products_limit
  before insert on public.products
  for each row execute function private.enforce_row_limit('300', 'productos');

-- shortcut: subidas simultáneas pueden pasarse por unas pocas; si importa, contar con un trigger en storage.objects.
create or replace function private.has_media_room(target_venue_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) < 400 from storage.objects
  where bucket_id = 'venue-media' and name like target_venue_id::text || '/%';
$$;

revoke all on function private.has_media_room(uuid) from public;
grant execute on function private.has_media_room(uuid) to authenticated, service_role;

drop policy if exists venue_media_insert_member on storage.objects;
create policy venue_media_insert_member
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'venue-media'
    and private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
    and private.has_media_room(public.try_parse_uuid((storage.foldername(name))[1]))
  );

-- ============================================================================
-- Largo de los textos. NOT VALID: se exige en lo nuevo sin fallar por lo que ya esté guardado.
-- ============================================================================

alter table public.venues drop constraint if exists venues_text_limits;
alter table public.venues add constraint venues_text_limits check (
  char_length(name) <= 80
  and char_length(description) <= 300
  and char_length(coalesce(address, '')) <= 300
  and char_length(coalesce(phone, '')) <= 30
  and char_length(coalesce(email, '')) <= 254
  and char_length(coalesce(instagram, '')) <= 200
  and char_length(coalesce(website, '')) <= 300
  and char_length(coalesce(logo_path, '')) <= 500
  and char_length(coalesce(hero_path, '')) <= 500
  and char_length(timezone) <= 64
  and char_length(locale) <= 20
  and octet_length(open_hours::text) <= 5000
  and octet_length(theme::text) <= 1000
) not valid;

alter table public.categories drop constraint if exists categories_text_limits;
alter table public.categories add constraint categories_text_limits check (
  char_length(name) <= 80 and char_length(description) <= 300
) not valid;

alter table public.products drop constraint if exists products_text_limits;
alter table public.products add constraint products_text_limits check (
  char_length(name) <= 120
  and char_length(description) <= 500
  and char_length(coalesce(image_path, '')) <= 500
  and char_length(image_alt) <= 200
) not valid;

-- ============================================================================
-- La web y el Instagram también vuelven a revisión
-- ============================================================================

create or replace function private.reopen_venue_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Los cambios hechos por el equipo desde el SQL Editor no tienen usuario y no necesitan revisión.
  if (select auth.uid()) is not null then
    update public.venue_verifications
    set approved_at = null,
      previous_identity = concat_ws(' · ', old.name, nullif(btrim(old.phone), ''), '/c/' || old.slug,
        'Instagram: ' || coalesce(nullif(btrim(old.instagram), ''), 'ninguno'),
        'Web: ' || coalesce(nullif(btrim(old.website), ''), 'ninguna'))
    where venue_id = new.id and approved_at is not null;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_venues_reopen_review on public.venues;
create trigger trg_venues_reopen_review
  after update on public.venues
  for each row when (
    new.name is distinct from old.name
    or new.slug is distinct from old.slug
    or regexp_replace(coalesce(new.phone, ''), '\D', '', 'g') is distinct from regexp_replace(coalesce(old.phone, ''), '\D', '', 'g')
    or btrim(coalesce(new.instagram, '')) is distinct from btrim(coalesce(old.instagram, ''))
    or btrim(coalesce(new.website, '')) is distinct from btrim(coalesce(old.website, ''))
  )
  execute function private.reopen_venue_review();

-- Cambia el tipo de resultado, así que hay que recrearla.
drop function if exists public.list_venue_reviews();
create function public.list_venue_reviews()
returns table (
  venue_id uuid, name text, slug text, description text, address text, phone text, is_published boolean,
  owner_name text, ruc text, email text, approved_at timestamptz, rejection_reason text, created_at timestamptz,
  previous_identity text, instagram text, website text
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
      r.approved_at, r.rejection_reason, r.created_at, r.previous_identity, v.instagram, v.website
    from public.venue_verifications r
    join public.venues v on v.id = r.venue_id
    order by r.created_at desc;
end;
$$;

revoke all on function public.list_venue_reviews() from public, anon;
grant execute on function public.list_venue_reviews() to authenticated;
