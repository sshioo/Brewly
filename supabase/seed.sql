-- Brewly: datos semilla de desarrollo (locales FICTICIOS para pruebas + borrador Mia Piura)
-- IMPORTANTE: Los datos de Mia Piura NO están confirmados para publicación real (is_published = false).
-- Este script es idempotente: se puede ejecutar varias veces sin duplicar registros.

-- Local 1 (ficticio, publicado): Café Sol
insert into public.venues (
  id, slug, name, description, address, phone, email, instagram,
  timezone, currency, locale, open_hours, theme, is_published
)
values (
  '11111111-1111-4111-8111-111111111111',
  'cafe-sol',
  'Café Sol (Prueba)',
  'Tostado artesanal y pastelería fresca para probar Brewly.',
  'Av. Ejemplo 123, Piura',
  '+51 900 000 001',
  'hola@cafesol.example',
  '@cafesol.example',
  'America/Lima',
  'PEN',
  'es-PE',
  '[
    {"day":"Lunes","closed":false,"open":"08:00","close":"20:00"},
    {"day":"Martes","closed":false,"open":"08:00","close":"20:00"},
    {"day":"Miércoles","closed":false,"open":"08:00","close":"20:00"},
    {"day":"Jueves","closed":false,"open":"08:00","close":"20:00"},
    {"day":"Viernes","closed":false,"open":"08:00","close":"21:00"},
    {"day":"Sábado","closed":false,"open":"09:00","close":"21:00"},
    {"day":"Domingo","closed":true,"open":"09:00","close":"14:00"}
  ]'::jsonb,
  '{"primary":"#5a3a24","accent":"#c48a3a","background":"#fbf8f4"}'::jsonb,
  true
)
on conflict (id) do nothing;

insert into public.categories (id, venue_id, name, description, sort_order, is_active)
values
  ('11111111-0001-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Bebidas', 'Café de especialidad y bebidas calientes.', 1, true),
  ('11111111-0002-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Postres', 'Horneados del día.', 2, true),
  ('11111111-0003-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Temporada (oculta)', 'Categoría inactiva de prueba.', 3, false)
on conflict (id) do nothing;

insert into public.products (id, venue_id, category_id, name, description, price_cents, image_alt, is_available, sort_order)
values
  ('11111111-1001-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '11111111-0001-4111-8111-111111111111', 'Americano', 'Espresso doble con agua filtrada.', 700, 'Taza de café americano', true, 1),
  ('11111111-1002-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '11111111-0001-4111-8111-111111111111', 'Latte Vainilla', 'Leche vaporizada con toque de vainilla.', 950, 'Latte de vainilla', true, 2),
  ('11111111-1003-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '11111111-0002-4111-8111-111111111111', 'Brownie de Cacao', 'Tibio con nueces.', 800, 'Brownie de cacao', true, 1),
  ('11111111-1004-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', '11111111-0002-4111-8111-111111111111', 'Tartaleta (agotada)', 'Producto no disponible para validar RLS pública.', 900, 'Tartaleta', false, 2)
on conflict (id) do nothing;

-- Local 2 (ficticio, NO publicado): Café Luna
insert into public.venues (
  id, slug, name, description, address, phone, email, instagram,
  timezone, currency, locale, open_hours, theme, is_published
)
values (
  '22222222-2222-4222-8222-222222222222',
  'cafe-luna',
  'Café Luna (Prueba)',
  'Borrador privado para validar aislamiento entre cafeterías.',
  'Jr. Privado 456, Lima',
  '+51 900 000 002',
  'hola@cafeluna.example',
  '@cafeluna.example',
  'America/Lima',
  'PEN',
  'es-PE',
  '[
    {"day":"Lunes","closed":false,"open":"09:00","close":"19:00"},
    {"day":"Martes","closed":false,"open":"09:00","close":"19:00"},
    {"day":"Miércoles","closed":false,"open":"09:00","close":"19:00"},
    {"day":"Jueves","closed":false,"open":"09:00","close":"19:00"},
    {"day":"Viernes","closed":false,"open":"09:00","close":"19:00"},
    {"day":"Sábado","closed":true,"open":"09:00","close":"14:00"},
    {"day":"Domingo","closed":true,"open":"09:00","close":"14:00"}
  ]'::jsonb,
  '{"primary":"#2b3a4a","accent":"#6b8e9f","background":"#f6f8fa"}'::jsonb,
  false
)
on conflict (id) do nothing;

insert into public.categories (id, venue_id, name, description, sort_order, is_active)
values
  ('22222222-0001-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'Cold Brew', 'Extracciones en frío.', 1, true)
on conflict (id) do nothing;

insert into public.products (id, venue_id, category_id, name, description, price_cents, image_alt, is_available, sort_order)
values
  ('22222222-1001-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', '22222222-0001-4222-8222-222222222222', 'Cold Brew Secreto', 'Producto de borrador que Café Sol no debe ver ni modificar.', 1100, 'Vaso de cold brew', true, 1)
on conflict (id) do nothing;

-- Borrador piloto heredado de la demo: Mia Piura (NO publicado hasta confirmar datos reales)
insert into public.venues (
  id, slug, name, description, address,
  timezone, currency, locale, open_hours, theme, is_published
)
values (
  '33333333-3333-4333-8333-333333333333',
  'mia-piura',
  'Mia Piura',
  'Café, postres y algo rico para acompañar tu día.',
  'UTP Piura · A-02 (por confirmar)',
  'America/Lima',
  'PEN',
  'es-PE',
  '[]'::jsonb,
  '{"primary":"#5a3a24","accent":"#c48a3a","background":"#fbf8f4"}'::jsonb,
  false
)
on conflict (id) do nothing;

insert into public.categories (id, venue_id, name, sort_order, is_active)
values
  ('33333333-0001-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Bebidas', 1, true),
  ('33333333-0002-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Sándwiches', 2, true),
  ('33333333-0003-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Postres', 3, true),
  ('33333333-0004-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Almuerzos', 4, true)
on conflict (id) do nothing;

insert into public.products (id, venue_id, category_id, name, price_cents, image_alt, is_available, sort_order)
values
  ('33333333-1001-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0001-4333-8333-333333333333', 'Cappuccino', 850, 'Cappuccino', true, 1),
  ('33333333-1002-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0001-4333-8333-333333333333', 'Chai Latte', 850, 'Chai Latte', true, 2),
  ('33333333-1003-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0001-4333-8333-333333333333', 'Macchiato', 850, 'Macchiato', true, 3),
  ('33333333-1004-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0001-4333-8333-333333333333', 'Espresso', 850, 'Espresso', true, 4),
  ('33333333-1005-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0002-4333-8333-333333333333', 'Sándwich de jamón', 790, 'Sándwich de jamón', true, 1),
  ('33333333-1006-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0003-4333-8333-333333333333', 'Cheesecake de fresa', 690, 'Cheesecake de fresa', true, 1),
  ('33333333-1007-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', '33333333-0004-4333-8333-333333333333', 'Ensalada tibia', 1050, 'Ensalada tibia', true, 1)
on conflict (id) do nothing;
