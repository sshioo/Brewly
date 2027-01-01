-- Brewly: prueba transaccional de aislamiento RLS entre dos locales ficticios
-- Ejecutar en el SQL Editor de Supabase o con psql después de aplicar las migraciones.
-- Todo ocurre dentro de BEGIN ... ROLLBACK: no deja registros de prueba en la base de datos.

begin;

-- ============================================================================
-- Preparación (ejecutada como administrador / postgres antes de cambiar de rol)
-- ============================================================================

do $$
declare
  v_user_sol_owner  uuid := 'aaaaaaaa-0000-4000-8000-000000000001';
  v_user_sol_editor uuid := 'aaaaaaaa-0000-4000-8000-000000000002';
  v_user_luna_owner uuid := 'bbbbbbbb-0000-4000-8000-000000000001';

  v_venue_sol  uuid := 'aaaa1111-0000-4000-8000-000000000001';
  v_venue_luna uuid := 'bbbb2222-0000-4000-8000-000000000001';

  v_cat_sol_active   uuid := 'aaaa1111-0001-4000-8000-000000000001';
  v_cat_sol_inactive uuid := 'aaaa1111-0002-4000-8000-000000000001';
  v_cat_luna_active  uuid := 'bbbb2222-0001-4000-8000-000000000001';

  v_prod_sol_avail   uuid := 'aaaa1111-1001-4000-8000-000000000001';
  v_prod_sol_unavail uuid := 'aaaa1111-1002-4000-8000-000000000001';
  v_prod_luna_avail  uuid := 'bbbb2222-1001-4000-8000-000000000001';
begin
  -- Usuarios ficticios en auth.users
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values
    (v_user_sol_owner,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner.sol@test.brewly.local',  '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (v_user_sol_editor, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'editor.sol@test.brewly.local', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (v_user_luna_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner.luna@test.brewly.local', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now())
  on conflict (id) do nothing;

  -- Dos locales ficticios (Sol publicado, Luna borrador privado)
  insert into public.venues (id, slug, name, is_published)
  values
    (v_venue_sol,  'rls-test-sol',  'RLS Sol',  true),
    (v_venue_luna, 'rls-test-luna', 'RLS Luna', false);

  insert into public.venue_memberships (venue_id, user_id, role)
  values
    (v_venue_sol,  v_user_sol_owner,  'owner'),
    (v_venue_sol,  v_user_sol_editor, 'editor'),
    (v_venue_luna, v_user_luna_owner, 'owner');

  insert into public.categories (id, venue_id, name, is_active)
  values
    (v_cat_sol_active,   v_venue_sol,  'Bebidas Sol', true),
    (v_cat_sol_inactive, v_venue_sol,  'Oculta Sol',  false),
    (v_cat_luna_active,  v_venue_luna, 'Bebidas Luna', true);

  insert into public.products (id, venue_id, category_id, name, price_cents, is_available)
  values
    (v_prod_sol_avail,   v_venue_sol,  v_cat_sol_active,  'Espresso Sol',   800, true),
    (v_prod_sol_unavail, v_venue_sol,  v_cat_sol_active,  'Agotado Sol',    900, false),
    (v_prod_luna_avail,  v_venue_luna, v_cat_luna_active, 'Espresso Luna', 1000, true);
end $$;

-- ============================================================================
-- 1. Pruebas como rol ANON
-- ============================================================================
set local role anon;
select set_config('request.jwt.claims', '{}', true);

do $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.venues where id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 1 then raise exception 'FALLO anon: debería leer el local publicado Sol'; end if;

  select count(*) into v_count from public.venues where id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO anon: NO debería leer el local borrador Luna'; end if;

  select count(*) into v_count from public.categories where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 1 then raise exception 'FALLO anon: solo debería ver la categoría activa de Sol (actual: %)', v_count; end if;

  select count(*) into v_count from public.products where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 1 then raise exception 'FALLO anon: solo debería ver el producto disponible de Sol (actual: %)', v_count; end if;

  select count(*) into v_count from public.products where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO anon: NO debería ver productos de Luna'; end if;

  begin
    perform 1 from public.venue_memberships;
    raise exception 'FALLO anon: NO debería leer venue_memberships';
  exception when insufficient_privilege then
    null;
  end;

  -- Con permisos mínimos explícitos, anon debe recibir insufficient_privilege en UPDATE
  begin
    update public.venues set name = 'Hacked' where id = 'aaaa1111-0000-4000-8000-000000000001';
    get diagnostics v_count = row_count;
    if v_count <> 0 then raise exception 'FALLO anon: pudo actualizar venues'; end if;
  exception when insufficient_privilege then
    null;
  end;

  raise notice 'PASS: Bloque 1 (anon)';
end $$;

-- ============================================================================
-- 2. Pruebas como OWNER de Sol (no debe leer ni modificar Luna)
-- ============================================================================
reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);

do $$
declare
  v_count integer;
  v_blocked boolean;
begin
  -- Puede leer todo en Sol (incluyendo ocultos/agotados y membresías)
  select count(*) into v_count from public.venues where id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 1 then raise exception 'FALLO owner Sol: debería leer Sol'; end if;

  select count(*) into v_count from public.categories where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 2 then raise exception 'FALLO owner Sol: debería ver ambas categorías de Sol (actual: %)', v_count; end if;

  select count(*) into v_count from public.products where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 2 then raise exception 'FALLO owner Sol: debería ver ambos productos de Sol (actual: %)', v_count; end if;

  select count(*) into v_count from public.venue_memberships where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 2 then raise exception 'FALLO owner Sol: debería ver membresías de Sol (actual: %)', v_count; end if;

  -- NO puede leer nada de Luna (borrador)
  select count(*) into v_count from public.venues where id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo leer venue borrador Luna'; end if;

  select count(*) into v_count from public.categories where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo leer categorías de Luna'; end if;

  select count(*) into v_count from public.products where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo leer productos de Luna'; end if;

  select count(*) into v_count from public.venue_memberships where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo leer membresías de Luna'; end if;

  -- Puede actualizar Sol (incluyendo publicación)
  update public.venues set description = 'Actualizado por owner Sol' where id = 'aaaa1111-0000-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 1 then raise exception 'FALLO owner Sol: debería poder actualizar Sol'; end if;

  -- NO puede actualizar ni borrar Luna
  update public.venues set name = 'Intruso' where id = 'bbbb2222-0000-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo actualizar Luna'; end if;

  delete from public.products where id = 'bbbb2222-1001-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 0 then raise exception 'FALLO owner Sol: pudo eliminar producto de Luna'; end if;

  -- NO puede insertar categoría en Luna
  v_blocked := false;
  begin
    insert into public.categories (venue_id, name) values ('bbbb2222-0000-4000-8000-000000000001', 'Inyectada');
  exception when insufficient_privilege then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO owner Sol: pudo insertar categoría en Luna'; end if;

  -- NO puede insertar membresía en Luna
  v_blocked := false;
  begin
    insert into public.venue_memberships (venue_id, user_id, role)
    values ('bbbb2222-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'owner');
  exception when insufficient_privilege then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO owner Sol: pudo agregarse como miembro de Luna'; end if;

  -- NO puede crear un producto en Sol apuntando a una categoría de Luna (FK compuesta)
  v_blocked := false;
  begin
    insert into public.products (venue_id, category_id, name, price_cents)
    values ('aaaa1111-0000-4000-8000-000000000001', 'bbbb2222-0001-4000-8000-000000000001', 'Cruce ilegal', 500);
  exception when foreign_key_violation then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO owner Sol: pudo enlazar producto de Sol con categoría de Luna'; end if;

  raise notice 'PASS: Bloque 2 (owner Sol aislado de Luna)';
end $$;

-- ============================================================================
-- 3. Pruebas como EDITOR de Sol (permisos restringidos frente a owner)
-- ============================================================================
reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}',
  true
);

do $$
declare
  v_count integer;
  v_blocked boolean;
begin
  -- Puede editar descripción del local
  update public.venues set description = 'Editado por editor' where id = 'aaaa1111-0000-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 1 then raise exception 'FALLO editor Sol: debería poder actualizar perfil'; end if;

  -- NO puede cambiar is_published ni slug
  v_blocked := false;
  begin
    update public.venues set is_published = false where id = 'aaaa1111-0000-4000-8000-000000000001';
  exception when raise_exception then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO editor Sol: pudo cambiar is_published'; end if;

  v_blocked := false;
  begin
    update public.venues set slug = 'nuevo-slug' where id = 'aaaa1111-0000-4000-8000-000000000001';
  exception when raise_exception then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO editor Sol: pudo cambiar slug'; end if;

  -- NO puede borrar el local ni gestionar membresías
  v_blocked := false;
  begin
    delete from public.venues where id = 'aaaa1111-0000-4000-8000-000000000001';
  exception when insufficient_privilege then
    v_blocked := true;
  end;
  if not v_blocked then raise exception 'FALLO editor Sol: pudo eliminar el local'; end if;

  select count(*) into v_count from public.venue_memberships where venue_id = 'aaaa1111-0000-4000-8000-000000000001';
  if v_count <> 1 then raise exception 'FALLO editor Sol: solo debería ver su propia membresía (actual: %)', v_count; end if;

  raise notice 'PASS: Bloque 3 (editor Sol restringido)';
end $$;

-- ============================================================================
-- 4. Pruebas con Luna PUBLICADO: owner Sol sigue sin poder modificar Luna
-- ============================================================================
reset role;
select set_config('request.jwt.claims', '{}', true);
update public.venues set is_published = true where id = 'bbbb2222-0000-4000-8000-000000000001';

set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}',
  true
);

do $$
declare
  v_count integer;
begin
  -- Con Luna publicado, owner Sol solo puede verlo como tienda pública, nunca sus membresías ni modificarlo
  select count(*) into v_count from public.venue_memberships where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  if v_count <> 0 then raise exception 'FALLO: owner Sol pudo ver membresías de Luna publicado'; end if;

  update public.venues set name = 'Intruso publicado' where id = 'bbbb2222-0000-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 0 then raise exception 'FALLO: owner Sol pudo editar Luna publicado'; end if;

  update public.products set price_cents = 1 where venue_id = 'bbbb2222-0000-4000-8000-000000000001';
  get diagnostics v_count = row_count;
  if v_count <> 0 then raise exception 'FALLO: owner Sol pudo editar precios de Luna publicado'; end if;

  raise notice 'PASS: Bloque 4 (escritura cruzada bloqueada incluso con local publicado)';
end $$;

-- ============================================================================
-- 5. Aislamiento en storage.objects (si el esquema storage está presente)
-- ============================================================================
reset role;
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'objects') then
    -- Verificar que un miembro de Sol no pueda insertar en la carpeta de Luna
    set local role authenticated;
    perform set_config(
      'request.jwt.claims',
      '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}',
      true
    );

    begin
      insert into storage.objects (bucket_id, name)
      values ('venue-media', 'bbbb2222-0000-4000-8000-000000000001/products/intruso.png');
      raise exception 'FALLO storage: owner Sol pudo subir archivo en carpeta de Luna';
    exception when insufficient_privilege then
      raise notice 'PASS: Bloque 5 (storage.objects aislado entre locales)';
    end;
    reset role;
  else
    raise notice 'SKIP: Bloque 5 (esquema storage no disponible en este entorno)';
  end if;
end $$;

rollback;
