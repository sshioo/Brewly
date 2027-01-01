-- Brewly: límites de uso por negocio.
-- Ejecutar en el SQL Editor. Todo ocurre dentro de BEGIN ... ROLLBACK: no deja registros.

begin;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('dddddddd-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dueno.limites@test.brewly.local', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now());
insert into public.venues (id, slug, name) values ('dddd1111-0000-4000-8000-000000000001', 'limites-prueba', 'Límites');
insert into public.venue_memberships (venue_id, user_id, role)
values ('dddd1111-0000-4000-8000-000000000001', 'dddddddd-0000-4000-8000-000000000001', 'owner');
insert into public.categories (id, venue_id, name)
values ('dddd1111-0001-4000-8000-000000000001', 'dddd1111-0000-4000-8000-000000000001', 'Única');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"dddddddd-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
declare
  v_id uuid := 'dddd1111-0000-4000-8000-000000000001';
  v_cat uuid := 'dddd1111-0001-4000-8000-000000000001';
  v_path text := v_id || '/products/foto-';
begin
  insert into public.products (venue_id, category_id, name, price_cents) select v_id, v_cat, 'P' || n, 100 from generate_series(1, 300) n;
  begin
    insert into public.products (venue_id, category_id, name, price_cents) values (v_id, v_cat, 'De más', 100);
    raise exception 'FALLA: pasó de 300 productos.' using errcode = 'XX000';
  exception when raise_exception then null;
  end;
  delete from public.products where venue_id = v_id and name = 'P1';
  insert into public.products (venue_id, category_id, name, price_cents) values (v_id, v_cat, 'Reemplazo', 100);

  insert into public.categories (venue_id, name) select v_id, 'C' || n from generate_series(1, 39) n;
  begin
    insert into public.categories (venue_id, name) values (v_id, 'De más');
    raise exception 'FALLA: pasó de 40 categorías.' using errcode = 'XX000';
  exception when raise_exception then null;
  end;

  for n in 1..400 loop
    insert into storage.objects (bucket_id, name) values ('venue-media', v_path || n || '.webp');
  end loop;
  begin
    insert into storage.objects (bucket_id, name) values ('venue-media', v_path || '401.webp');
    raise exception 'FALLA: pasó de 400 fotos.' using errcode = 'XX000';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.venues set description = repeat('a', 301) where id = v_id;
    raise exception 'FALLA: aceptó un texto demasiado largo.' using errcode = 'XX000';
  exception when check_violation then null;
  end;

  begin
    delete from public.venue_memberships where venue_id = v_id;
    raise exception 'FALLA: el dueño pudo soltar su negocio.' using errcode = 'XX000';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.venues where id = v_id;
    raise exception 'FALLA: el dueño pudo borrar su negocio.' using errcode = 'XX000';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;

select 'Todo bien: los límites funcionan' as resultado;
