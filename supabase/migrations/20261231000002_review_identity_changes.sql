-- Brewly: si un negocio aprobado cambia de nombre, enlace o teléfono, vuelve a revisión.
-- La tienda sigue visible mientras tanto; el equipo la aprueba de nuevo o la rechaza, y rechazar la oculta.

alter table public.venue_verifications add column if not exists previous_identity text;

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
      previous_identity = concat_ws(' · ', old.name, nullif(btrim(old.phone), ''), '/c/' || old.slug)
    where venue_id = new.id and approved_at is not null;
  end if;
  return null;
end;
$$;

revoke all on function private.reopen_venue_review() from public;

drop trigger if exists trg_venues_reopen_review on public.venues;
create trigger trg_venues_reopen_review
  after update on public.venues
  for each row when (
    new.name is distinct from old.name
    or new.slug is distinct from old.slug
    or regexp_replace(coalesce(new.phone, ''), '\D', '', 'g') is distinct from regexp_replace(coalesce(old.phone, ''), '\D', '', 'g')
  )
  execute function private.reopen_venue_review();

-- Cambia el tipo de resultado, así que hay que recrearla.
drop function if exists public.list_venue_reviews();
create function public.list_venue_reviews()
returns table (
  venue_id uuid, name text, slug text, description text, address text, phone text, is_published boolean,
  owner_name text, ruc text, email text, approved_at timestamptz, rejection_reason text, created_at timestamptz,
  previous_identity text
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
      r.approved_at, r.rejection_reason, r.created_at, r.previous_identity
    from public.venue_verifications r
    join public.venues v on v.id = r.venue_id
    order by r.created_at desc;
end;
$$;

revoke all on function public.list_venue_reviews() from public, anon;
grant execute on function public.list_venue_reviews() to authenticated;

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
    rejection_reason = case when p_approve then null else btrim(p_reason) end,
    previous_identity = case when p_approve then null else previous_identity end
  where venue_id = p_venue_id;
  if not found then
    raise exception 'Ese negocio ya no existe.' using errcode = 'P0001';
  end if;

  if not p_approve then
    update public.venues set is_published = false where id = p_venue_id and is_published;
  end if;
end;
$$;
