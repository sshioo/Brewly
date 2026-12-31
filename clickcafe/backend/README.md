# Brewly API (Rust + Axum)

Backend en Rust para Brewly manteniendo **Supabase** como proveedor de PostgreSQL (con RLS), Auth y Storage.

> **Estado:** toolchain instalado (`rustc`/`cargo` 1.101, MSVC Build Tools) y `cargo check`, `cargo build` y `cargo test` ejecutados correctamente en este equipo. **Pendiente:** configurar `.env`, ejecutar las migraciones SQL de `supabase/` y probar los endpoints contra el proyecto real de Supabase.

## Cómo evita saltarse RLS

1. **Verificación criptográfica del JWT (`ES256` vía JWKS):**
   - El proyecto Supabase `clickcafe` firma sus tokens con **ES256 (P-256)** y publica la clave en `<SUPABASE_URL>/auth/v1/.well-known/jwks.json`.
   - `src/auth.rs` descarga y cachea el JWKS, valida firma, `exp`, `iss` y `aud = "authenticated"`, y rechaza sesiones anónimas (`is_anonymous = true`).
2. **Transacciones RLS por petición (`SET LOCAL`):**
   - `begin_anon_tx()` ejecuta `SET LOCAL ROLE anon` y limpia `request.jwt.claims` para rutas públicas (`/api/v1/storefronts/{slug}`).
   - `begin_auth_tx()` ejecuta `SET LOCAL ROLE authenticated` e inyecta los claims del JWT verificado (`sub`, `role`, `iss`) para rutas `/api/v1/admin/*`.
   - Como `SET LOCAL` dura solo la transacción, el pool nunca filtra la identidad de una cafetería a la siguiente petición.
3. **Rol de base de datos con mínimo privilegio (recomendado en producción):**
   No uses la credencial `postgres` (superusuario/owner) en producción. Crea un rol dedicado `NOINHERIT`, `NOSUPERUSER`, `NOBYPASSRLS` desde el SQL Editor de Supabase (elige una contraseña fuerte propia):

   ```sql
   create role clickcafe_api login password 'REEMPLAZA_CON_CLAVE_SEGURA'
     noinherit nosuperuser nocreatedb nocreaterole nobypassrls;

   grant anon to clickcafe_api;
   grant authenticated to clickcafe_api;
   ```

   Así, incluso si un handler olvidara llamar `begin_auth_tx()`, el rol por defecto no puede saltarse RLS ni leer tablas sin asumir `anon` o `authenticated`.

## Endpoints actuales

| Método | Ruta | Acceso |
| --- | --- | --- |
| `GET` | `/health` | Público (liveness) |
| `GET` | `/health/ready` | Público (ping Postgres) |
| `GET` | `/api/v1/storefronts/{slug}` | Público (`ROLE anon`) |
| `GET` | `/api/v1/admin/venues` | JWT requerido (`ROLE authenticated`) |
| `GET` | `/api/v1/admin/venues/{slug}` | JWT requerido + membresía |
| `PATCH` | `/api/v1/admin/venues/{id}` | JWT requerido + membresía |
| `PATCH` | `/api/v1/admin/venues/{id}/publish` | JWT requerido + `owner` |
| `POST` | `/api/v1/admin/venues/{id}/categories` | JWT requerido + membresía |
| `PATCH` / `DELETE` | `/api/v1/admin/categories/{id}` | JWT requerido + membresía |
| `POST` | `/api/v1/admin/venues/{id}/products` | JWT requerido + membresía |
| `PATCH` / `DELETE` | `/api/v1/admin/products/{id}` | JWT requerido + membresía |

## Compilar y ejecutar localmente

Prerrequisitos ya instalados en este equipo: **Visual Studio 2022 Build Tools** (carga C++) y **Rustup / stable-x86_64-pc-windows-msvc**. Si abres una terminal nueva y `cargo` no se reconoce, cierra y vuelve a abrirla (o agrega `%USERPROFILE%\.cargo\bin` al PATH de la sesión).

```powershell
cd clickcafe\backend
Copy-Item .env.example .env   # completa DATABASE_URL y los valores reales
cargo check
cargo build
cargo run
```

Prueba rápida sin base de datos: `GET http://localhost:8080/health`.

## Conexión con el frontend

`src/services/venueRepository.js` consume la API Rust cuando `VITE_API_BASE_URL` está definida en `.env.local` y envía `Authorization: Bearer <access_token>` obtenido de la sesión de Supabase Auth. Si no se define esa variable, el frontend sigue funcionando contra `supabase-js` directamente (o con datos de demostración).

Supabase Auth y Supabase Storage (subida de imágenes) se mantienen en el cliente; la API Rust solo gestiona las operaciones de negocio sobre PostgreSQL con RLS.

## Para instalar el toolchain en otro equipo Windows

1. Instalar **Visual Studio Build Tools** con la carga *"Desarrollo para el escritorio con C++"*:
   ```powershell
   winget install Microsoft.VisualStudio.2022.BuildTools --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
   ```
2. Instalar **Rustup**:
   ```powershell
   winget install Rustlang.Rustup
   ```
3. Abrir una nueva terminal y comprobar:
   ```powershell
   rustc --version
   cargo --version
   cd backend
   cargo check
   ```
