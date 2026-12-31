# Supabase — Configuración y pruebas de RLS

## 1. Crear proyecto y aplicar migraciones

En un proyecto de Supabase (local con `supabase start` o en la nube):

1. Ejecuta en orden los archivos SQL de `supabase/migrations/`:
   - `20261228000001_initial_schema.sql`
   - `20261228000002_storage_media.sql`
2. Opcional para desarrollo, ejecuta `supabase/seed.sql` (crea dos locales ficticios `cafe-sol` publicado y `cafe-luna` borrador, además del borrador heredado `mia-piura` sin publicar).

## 2. Probar aislamiento RLS con dos locales ficticios

Ejecuta `supabase/tests/rls_isolation.sql` completo en el **SQL Editor** de Supabase (o con `psql`).
El script corre dentro de `BEGIN ... ROLLBACK` y verifica:

- `anon` solo lee locales publicados, categorías activas y productos disponibles; no lee `venue_memberships` ni borradores.
- Un propietario de **Sol** puede leer/editar Sol y ver sus borradores/agotados, pero **no puede leer ni modificar Luna** (ni siquiera modificarlo si Luna se publica).
- La clave foránea compuesta `(venue_id, category_id)` impide enlazar productos de un local con categorías de otro.
- Un `editor` puede editar perfil/carta pero **no puede cambiar `slug`, `is_published`, eliminar el local ni gestionar membresías**.
- `storage.objects` bloquea subidas en la carpeta `<venue_id>` de otro local.

## 3. Crear usuarios y membresías de prueba

Para probar la interfaz `/admin` con dos dueños reales:

1. Crea dos usuarios en **Authentication → Users** (por ejemplo `dueno-sol@ejemplo.com` y `dueno-luna@ejemplo.com`).
2. Copia sus UUID y asígnalos en el SQL Editor:

```sql
insert into public.venue_memberships (venue_id, user_id, role)
values
  ('11111111-1111-4111-8111-111111111111', '<UUID-DUENO-SOL>', 'owner'),
  ('22222222-2222-4222-8222-222222222222', '<UUID-DUENO-LUNA>', 'owner')
on conflict (venue_id, user_id) do nothing;
```

3. Configura `.env.local` en la raíz del proyecto a partir de `.env.example`:

```bash
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-o-publishable-key
```

Nunca coloques `service_role` en el frontend.
