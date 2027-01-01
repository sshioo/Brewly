# Supabase — Configuración y pruebas de RLS

## 1. Crear proyecto y aplicar migraciones

En un proyecto de Supabase (local con `supabase start` o en la nube):

1. Ejecuta en orden los archivos SQL de `supabase/migrations/`:
   - `20261228000001_initial_schema.sql`
   - `20261228000002_storage_media.sql`
   - `20261231000001_create_my_venue.sql`
   - `20261231000002_review_identity_changes.sql`
   - `20270101000001_usage_limits.sql`
2. Opcional para desarrollo, ejecuta `supabase/seed.sql` (crea dos locales ficticios `cafe-sol` publicado y `cafe-luna` borrador).

## 2. Probar aislamiento RLS con dos locales ficticios

Ejecuta `supabase/tests/rls_isolation.sql` completo en el **SQL Editor** de Supabase (o con `psql`).
El script corre dentro de `BEGIN ... ROLLBACK` y verifica:

- `anon` solo lee locales publicados, categorías activas y productos disponibles; no lee `venue_memberships` ni borradores.
- Un propietario de **Sol** puede leer/editar Sol y ver sus borradores/agotados, pero **no puede leer ni modificar Luna** (ni siquiera modificarlo si Luna se publica).
- La clave foránea compuesta `(venue_id, category_id)` impide enlazar productos de un local con categorías de otro.
- Un `editor` puede editar perfil/carta pero **no puede cambiar `slug`, `is_published`, eliminar el local ni gestionar membresías**.
- `storage.objects` bloquea subidas en la carpeta `<venue_id>` de otro local.

`supabase/tests/review_identity.sql` comprueba, también sin dejar registros, que un negocio aprobado vuelve a revisión si cambia de nombre, enlace, teléfono, Instagram o web.

`supabase/tests/usage_limits.sql` comprueba los límites por negocio: 40 categorías, 300 productos, 400 fotos y el largo de los textos. También que un dueño no pueda soltar su negocio para crear otro. Borrar un negocio o cambiar sus miembros se hace desde el SQL Editor.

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

## 4. Registro automático

El dueño registra su cuenta y su negocio en `/admin?modo=registro`. Para que funcione, en Supabase:

1. **Authentication → URL Configuration:** pon la dirección de la web en *Site URL* y añade `<tu-web>/admin` en *Redirect URLs* (y `http://localhost:5173/admin` para desarrollo).
2. **Authentication → Sign In / Providers → Email:** deja activos el registro y la confirmación de correo.
3. **Authentication → SMTP:** configura un proveedor de correo propio; el de Supabase es solo para pruebas y tiene un límite muy bajo.
4. **Control contra robots** (Cloudflare Turnstile), en este orden para no dejar a nadie sin entrar:
   - Crea un widget en Cloudflare → Turnstile con el dominio de la web y `localhost`.
   - Pon su *Site Key* en `VITE_TURNSTILE_SITE_KEY` (Cloudflare Pages y `.env.local`) y publica de nuevo.
   - Cuando la comprobación ya se vea en `/admin`, actívala en [Supabase](https://supabase.com/dashboard/project/_/auth/protection) (*Enable CAPTCHA protection* → Turnstile) con la *Secret Key*.

Cada cuenta puede crear un negocio.

### Aprobar un negocio

Ningún negocio registrado se puede publicar hasta que lo apruebes en `/revision`. Para darte acceso, crea tu cuenta y ejecuta una vez en el **SQL Editor**:

```sql
insert into private.platform_admins (user_id)
select id from auth.users where email = 'TU-CORREO'
on conflict do nothing;
```

Antes de aprobar, compara el RUC con la [consulta de SUNAT](https://e-consultaruc.sunat.gob.pe/) y confirma por WhatsApp que quien se registró es el responsable. Rechazar pide un motivo, que el dueño ve en su panel, y oculta la tienda si ya estaba publicada.

## 5. Alta hecha por el equipo

Si prefieres crearlo tú, no hace falta escribir SQL a mano. Elige una plantilla (se ven en `/plantillas`) y ejecuta:

```bash
npm run nuevo-negocio -- --plantilla=heladeria --nombre="Heladería La Plaza" --correo=dueno@ejemplo.com
```

1. Crea antes el usuario del dueño en **Authentication → Users** (o quita `--correo` y asígnalo después).
2. Pega en el **SQL Editor** el archivo que aparece en `nuevos-negocios/` (esa carpeta no se sube a Git).
3. Cambia en `/admin/<enlace>` la carta y los precios de muestra. El negocio nace como borrador.

Las plantillas están en `src/data/plantillas.js` y los diseños en `src/components/ProductList.jsx`.
