-- Brewly: un negocio aprobado que cambia de identidad vuelve a revisión.
-- Ejecutar en el SQL Editor. Todo ocurre dentro de BEGIN ... ROLLBACK: no deja registros.

begin;

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('cccccccc-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dueno.revision@test.brewly.local', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('cccccccc-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'equipo.revision@test.brewly.local', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now());
insert into private.platform_admins (user_id) values ('cccccccc-0000-4000-8000-000000000002');
insert into public.venues (id, slug, name, phone, is_published)
values ('cccc1111-0000-4000-8000-000000000001', 'revision-prueba', 'Nombre aprobado', '+51 900 000 000', true);
insert into public.venue_memberships (venue_id, user_id, role)
values ('cccc1111-0000-4000-8000-000000000001', 'cccccccc-0000-4000-8000-000000000001', 'owner');
insert into public.venue_verifications (venue_id, owner_name, ruc, approved_at)
values ('cccc1111-0000-4000-8000-000000000001', 'Persona de prueba', '20131312955', now());

-- Como dueño
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000001","role":"authenticated"}', true);

do $$
declare
  v_id uuid := 'cccc1111-0000-4000-8000-000000000001';
begin
  update public.venues set description = 'Otra descripción', phone = '+51900000000' where id = v_id;
  if (select approved_at from public.venue_verifications where venue_id = v_id) is null then
    raise exception 'FALLA: un cambio menor no debe reabrir la revisión.';
  end if;

  update public.venues set name = 'Otro nombre' where id = v_id;
  if (select approved_at from public.venue_verifications where venue_id = v_id) is not null then
    raise exception 'FALLA: cambiar el nombre debe reabrir la revisión.';
  end if;
  if not (select is_published from public.venues where id = v_id) then
    raise exception 'FALLA: la tienda debe seguir visible mientras se revisa.';
  end if;

  begin
    update public.venue_verifications set approved_at = now() where venue_id = v_id;
    raise exception 'FALLA: el dueño no debe poder aprobarse.' using errcode = 'XX000';
  exception when insufficient_privilege then null;
  end;

  begin
    perform public.review_venue(v_id, true);
    raise exception 'FALLA: el dueño no debe poder usar la revisión.' using errcode = 'XX000';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Como equipo de Brewly
select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000002","role":"authenticated"}', true);

do $$
declare
  v_id uuid := 'cccc1111-0000-4000-8000-000000000001';
begin
  if (select previous_identity from public.list_venue_reviews() where venue_id = v_id) not like 'Nombre aprobado%' then
    raise exception 'FALLA: el equipo debe ver el nombre anterior.';
  end if;
  perform public.review_venue(v_id, true);
  if (select approved_at from public.list_venue_reviews() where venue_id = v_id) is null then
    raise exception 'FALLA: el equipo debe poder aprobar de nuevo.';
  end if;
end $$;

-- Un dueño aprobado que cambia su web por otra
select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000001","role":"authenticated"}', true);
update public.venues set website = 'https://premio-falso.example' where id = 'cccc1111-0000-4000-8000-000000000001';

select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000002","role":"authenticated"}', true);
do $$
declare
  v_id uuid := 'cccc1111-0000-4000-8000-000000000001';
begin
  if not exists (select 1 from public.list_venue_reviews()
    where venue_id = v_id and approved_at is null and website = 'https://premio-falso.example' and previous_identity like '%Web: ninguna') then
    raise exception 'FALLA: cambiar la web debe reabrir la revisión y mostrarla al equipo.';
  end if;
  perform public.review_venue(v_id, false, 'Prueba de rechazo');
end $$;

reset role;
do $$
begin
  if (select is_published from public.venues where id = 'cccc1111-0000-4000-8000-000000000001') then
    raise exception 'FALLA: rechazar debe ocultar la tienda.';
  end if;
end $$;

rollback;

select 'Todo bien: la revisión funciona' as resultado;
