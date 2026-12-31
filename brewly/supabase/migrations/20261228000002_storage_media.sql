-- Brewly: bucket y políticas de Storage para imágenes de cafeterías
-- Estructura de rutas: <venue_id>/<carpeta>/<archivo>
-- Ejemplo: 11111111-1111-4111-8111-111111111111/products/cappuccino.webp

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'venue-media',
  'venue-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists venue_media_select_anon on storage.objects;
drop policy if exists venue_media_select_authenticated on storage.objects;
drop policy if exists venue_media_insert_member on storage.objects;
drop policy if exists venue_media_update_member on storage.objects;
drop policy if exists venue_media_delete_member on storage.objects;

-- Lectura / listado solo para locales publicados o donde el usuario tiene membresía.
-- Nota: en un bucket public=true de Supabase, una URL pública directa /object/public/...
-- sirve el archivo si alguien conoce la ruta exacta; usar nombres aleatorios (UUID)
-- evita enumeración mientras mantiene carga rápida para la tienda pública.
create policy venue_media_select_anon
  on storage.objects for select
  to anon
  using (
    bucket_id = 'venue-media'
    and exists (
      select 1
      from public.venues v
      where v.id = public.try_parse_uuid((storage.foldername(name))[1])
        and v.is_published = true
    )
  );

create policy venue_media_select_authenticated
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'venue-media'
    and (
      private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
      or exists (
        select 1
        from public.venues v
        where v.id = public.try_parse_uuid((storage.foldername(name))[1])
          and v.is_published = true
      )
    )
  );

create policy venue_media_insert_member
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'venue-media'
    and private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
  );

create policy venue_media_update_member
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'venue-media'
    and private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
  )
  with check (
    bucket_id = 'venue-media'
    and private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
  );

create policy venue_media_delete_member
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'venue-media'
    and private.is_venue_member(public.try_parse_uuid((storage.foldername(name))[1]))
  );
