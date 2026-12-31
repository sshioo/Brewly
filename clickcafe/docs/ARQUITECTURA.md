# Brewly — Arquitectura y plan de producto

> Documento de trabajo para convertir la demo actual en una plataforma que permita a cafeterías sin página web crear y administrar su propia tienda virtual.
> El primer piloto propuesto es Mia Piura, sujeto a confirmar que el local está activo y quiere participar.

## 1. Producto y objetivo

Brewly ofrece a cada cafetería una página pública con su identidad, carta, horarios, ubicación y contacto, más un panel sencillo para mantener esa información actualizada. La página se comparte por enlace o QR.

El valor principal es que el negocio pueda tener una tienda virtual sin diseñar ni programar una web propia. Cada cafetería usa una plantilla común configurable con sus datos, logo, imágenes y colores. No se construye un sitio diferente desde cero por cada cliente.

### Resultado del piloto

Una cafetería entrega o carga su contenido, revisa una vista previa y publica una página que funciona bien en celular. Después puede cambiar productos, precios, fotos, horarios y disponibilidad desde su panel. Brewly genera una URL estable y un QR para compartirla.

### Alcance inicial

- Página pública por cafetería, responsive y en español.
- Perfil del local: nombre, descripción, logo, imágenes, ubicación, contacto y horarios.
- Carta con categorías, productos, precios, descripciones, imágenes y disponibilidad.
- Panel privado para editar el perfil y la carta.
- Vista previa y publicación.
- Ruta estable por slug, por ejemplo `/c/mia-piura`, y QR hacia esa ruta.
- Separación de datos y permisos por cafetería desde el inicio.

### Fuera del primer piloto

- Importación automática de cartas desde imágenes o PDF.
- Pagos en línea, suscripciones y facturación de Brewly.
- Alta y cobro self-service.
- Pantalla de barra en tiempo real, reportes avanzados y promociones.

El primer alta puede ser asistida por el equipo de Brewly. Para facilitar la carga se evaluará una plantilla CSV y un formulario guiado. La automatización por OCR se considerará después de observar qué formatos entregan los locales y cuántas correcciones requieren.

## 2. Estado actual del repositorio

La aplicación actual es una SPA de React 19, Vite 7, Tailwind CSS 3 y React Router 7. Ya tiene una primera tienda pública responsive en `/c/:slug`; `src/data/venues.js` selecciona la configuración del local y `src/data/products.js` conserva productos semilla. La configuración sigue siendo estática: no existe backend, base de datos, autenticación, panel administrativo ni persistencia. La ruta raíz redirige al ejemplo `/c/mia-piura` durante esta iteración.

La tienda pública ya muestra identidad, hero, filtros por categoría, productos, precios formateados por moneda y acción para copiar el enlace. Los datos heredados son solo una semilla y deben confirmarse con el local antes de publicar. La compilación y el lint aún deben verificarse: la instalación de dependencias no terminó porque el entorno no pudo resolver `registry.npmjs.org`.

## 3. Decisiones de arquitectura

### ADR-001 — Mantener React y Vite

**Decisión:** conservar React + Vite y evolucionar el frontend actual. No migrar a Next.js para el piloto. La entrada principal de clientes será un enlace o QR compartido por el local; el SEO de un directorio público no es una necesidad validada todavía.

Mantener la lógica de dominio y acceso a datos separada de los componentes para que una migración futura siga siendo posible si aparece una necesidad concreta de SSR o descubrimiento orgánico.

### ADR-002 — Supabase para el piloto

**Decisión:** usar Supabase como servicio gestionado para PostgreSQL, autenticación y almacenamiento de imágenes.

- El navegador usa la clave pública (`anon`/publishable); nunca se incluye una `service_role` en el frontend.
- La seguridad depende de políticas RLS en todas las tablas expuestas. RLS se diseña junto con el esquema, no como tarea posterior.
- Consultas y mutaciones se organizan en una capa de acceso a datos, separada de la UI.
- Operaciones privilegiadas que no sean seguras desde el navegador se implementan en funciones de servidor/Edge Functions cuando aparezcan.
- La disponibilidad, límites y costos del plan de Supabase se revisan antes de tráfico real. No se asume que el nivel gratuito sea adecuado para producción.

### ADR-003 — Publicación del frontend

**Decisión:** desplegar la salida estática de Vite en un hosting que soporte dominios propios, HTTPS y fallback SPA, como Cloudflare Pages o Vercel. Elegir proveedor al preparar el primer despliegue; no hace falta mover el hosting antes de desarrollar el flujo.

Las rutas profundas (`/c/:slug`, `/admin`) deben servir `index.html` al recargar. Se configurará la regla de fallback del proveedor elegido. El dominio de Brewly y los dominios personalizados por cafetería quedan para después de validar el piloto.

### ADR-004 — Identidad y rutas de cafetería

**Decisión:** resolver cada tienda por un `slug` único en la ruta. No usar subdominios en el piloto: un enlace corto por local es simple para QR y para compartir por WhatsApp.

| Ruta | Uso | Acceso |
| --- | --- | --- |
| `/` | Presentación de Brewly | Público |
| `/c/:slug` | Tienda pública del local | Público |
| `/admin` | Login y administración de locales autorizados | Usuario autenticado |
| `/admin/:slug` | Edición del local seleccionado | Membresía autorizada |
| `*` | Página no encontrada | Público |

Cuando se incorporen pedidos, se agregarán rutas públicas de pedido con tokens no predecibles y rutas protegidas para la operación del local.

### ADR-005 — Multi cafetería y autorización

**Decisión:** modelar múltiples cafeterías desde el comienzo aunque el piloto tenga una. Las tablas de negocio incluyen `venue_id`; cada usuario accede solo a locales donde tiene membresía.

- `venue_memberships` relaciona usuario y local, con rol.
- RLS valida pertenencia y permisos en cada lectura o escritura.
- La tienda pública solo expone campos publicados y necesarios para clientes.
- El primer dueño puede ser invitado/creado manualmente; onboarding self-service y facturación se postergan.
- Las políticas RLS se revisan con casos de dos locales para detectar cruces de datos antes de abrir el piloto.

### ADR-006 — Contenido y carga inicial

**Decisión:** soportar edición manual clara en el panel y carga asistida para la primera cafetería. Diseñar el modelo para poder agregar importación por CSV sin cambiar la tienda pública.

La importación desde foto/PDF no se considera garantizada en el MVP. Primero se medirá si la carta de los locales está disponible como archivo estructurado, imagen, publicación social u otro formato. Cualquier importación asistida debe permitir revisar y corregir productos antes de publicar.

### ADR-007 — Marca, moneda e idioma

- Brewly es la marca de la plataforma; cada cafetería conserva su propia marca dentro de la tienda.
- Nombre, descripción, logo, colores y datos del local provienen de la configuración del tenant, no de textos fijos en componentes.
- Mostrar moneda configurada por local mediante `Intl.NumberFormat`; el piloto de Piura usaría PEN si se confirma.
- Todo contenido del piloto en español, sin nombres de plantilla ni datos de contacto inventados.
- Título y metadatos compartibles se construyen con el nombre del local. La personalización de metadatos por ruta se implementará según lo permita la estrategia de hosting elegida.

### ADR-008 — API propia en Rust (Axum) manteniendo Supabase

**Decisión:** construir la API de negocio de Brewly en **Rust (`axum` + `sqlx` + `tokio`)** dentro de `backend/`, manteniendo **Supabase** para PostgreSQL (con RLS), Auth y Storage.

- `clickcafe-api` compila localmente (`cargo check`, `cargo build`, `cargo test` OK con Rust 1.101 + MSVC). `src/services/venueRepository.js` ya enruta las lecturas y escrituras de locales, categorías y productos a la API Rust cuando `VITE_API_BASE_URL` está definida, con fallback a `supabase-js` cuando no lo está. `authService.js` y Supabase Storage se mantienen en el cliente.
- El proyecto Supabase `clickcafe` firma los JWT con **ES256 (P-256)**; la API Rust verifica cada token criptográficamente contra el JWKS público (`/auth/v1/.well-known/jwks.json`), validando `exp`, `iss`, `aud = "authenticated"` y rechazando sesiones anónimas.
- **No saltarse RLS:** cada petición abre una transacción con `SET LOCAL ROLE anon` o `SET LOCAL ROLE authenticated` + `request.jwt.claims` (en `backend/src/db.rs`), y en producción se recomienda un rol de base de datos dedicado `clickcafe_api` con `NOINHERIT`, `NOSUPERUSER` y `NOBYPASSRLS`.
- Las rutas de subida de imágenes seguirán apoyándose en Supabase Storage (o endpoints firmados cuando haga falta).

## 4. Modelo de datos inicial

Montos en centavos (`*_cents`) para evitar errores de coma flotante. Las tablas de negocio llevan `venue_id`.

| Tabla | Campos iniciales |
| --- | --- |
| `venues` | `id`, `slug`, `name`, `description`, `logo_path`, `hero_path`, `address`, `phone`, `email`, `instagram`, `website`, `timezone`, `currency`, `open_hours`, `theme`, `is_published`, `created_at`, `updated_at` |
| `venue_memberships` | `venue_id`, `user_id`, `role` (`owner`/`editor`), `created_at` |
| `categories` | `id`, `venue_id`, `name`, `description`, `sort_order`, `is_active` |
| `products` | `id`, `venue_id`, `category_id`, `name`, `description`, `price_cents`, `image_path`, `image_alt`, `is_available`, `sort_order`, `updated_at` |

Los IDs deben ser UUID. La unicidad de `venues.slug` se valida en la base de datos. La categoría y el producto deben pertenecer al mismo local; esa integridad se valida en las operaciones y restricciones pertinentes.

### Entidades futuras de pedidos

No son requisito de la primera versión, pero se añadirán cuando se cierre el flujo de pedido:

- `tables`: local, código visible, estado y token/identificador del QR si el pedido es por mesa.
- `orders`: local, número, estado, notas, importes congelados y marcas de tiempo.
- `order_items`: nombre y precio snapshot, cantidad y opciones snapshot.
- `order_events`: cambios de estado para auditoría.

Al aceptar pedidos, el servidor validará precio y disponibilidad. Los pedidos históricos conservarán el precio y nombre del producto al momento de compra.

## 5. Estructura de la aplicación

- Rutas públicas y administrativas separadas.
- Componentes compartidos para identidad visual, carta, categorías y formularios.
- Capa `services`/`repositories` para lecturas y escrituras de Supabase; los componentes no construyen consultas SQL ni contienen reglas de permisos.
- Contexto o estado local para el tenant activo y estado de interfaz. Añadir una biblioteca de estado remoto solo si el flujo lo necesita.
- Formularios con etiquetas, validación, estados de guardado, error y éxito.
- Storage con rutas organizadas por `venue_id`; políticas limitan las escrituras al equipo del local.

## 6. Plan de trabajo

| Etapa | Trabajo | Criterio de salida |
| --- | --- | --- |
| **E0 — Alinear y sanear** | Confirmar cafetería piloto, quién carga contenido y requisitos mínimos; verificar dependencias/build/lint; validar textos e imágenes; ajustar rutas y contenido inicial con datos aprobados. | Alcance y contenido del piloto acordados; build y lint ejecutables. |
| **E1 — Tienda administrable** | Esquema Supabase, Auth, memberships y RLS; CRUD de perfil, categorías y productos; Storage; vista previa; conectar `/c/:slug` a datos remotos; plantilla de carga asistida/CSV si el piloto la necesita. | El dueño puede revisar y publicar una tienda desde celular; el cambio se refleja en su URL pública y no se filtra a otro local. |
| **E2 — Compartir y validar uso** | Generación de QR, mejoras de compartir, prueba con clientes y cafetería; medir tiempo de carga inicial y facilidad de actualización. | El local comparte su tienda y puede mantener la información sin intervención técnica rutinaria. |
| **E3 — Pedidos** | Carrito por local, envío y persistencia de pedidos, confirmación para cliente, aviso al local; definir pago en local o en línea según operación validada. | Un cliente completa un pedido y el local lo recibe de forma confiable. |
| **E4 — Operación** | Vista de barra, estados en vivo, opciones de productos, reportes y auditoría, según uso real del piloto. | El equipo opera pedidos y consulta resultados desde Brewly. |
| **E5 — Crecimiento comercial** | Alta de locales, invitaciones de equipo, dominios, planes y cobro recurrente. | Incorporar y atender varios locales de forma sostenible. |

El orden entre E2 y E3 puede ajustarse si la validación demuestra que tomar pedidos es indispensable para que un local adopte la tienda. En cualquier caso, no se debe presentar un carrito visual como recepción real de pedidos.

## 7. Datos necesarios para el piloto

- Confirmar que Mia Piura sigue activa y que acepta participar.
- Nombre oficial, descripción y logo.
- Ubicación exacta, mapa, teléfono/WhatsApp, correo y redes.
- Horarios y días de cierre.
- Carta completa: categorías, nombres, descripciones, precios, fotos y disponibilidad.
- Moneda y si los precios mostrados incluyen impuestos.
- Quién prepara y revisa la carga inicial, y qué formato de carta puede proporcionar.
- Requisitos de privacidad para formularios o datos personales, si se agregan.

No inventar datos comerciales ni publicar información del local sin validación del piloto.

## 8. Criterios técnicos y riesgos

1. **RLS es crítica:** una política incorrecta puede exponer datos entre cafeterías. Probar lectura y escritura cruzada con dos tenants antes de publicar.
2. **Backups y salida de datos:** documentar exportación de datos y fotos antes de depender del proveedor en producción.
3. **Costos y límites:** revisar plan, cuotas y condiciones de Supabase y del hosting antes de recibir uso real; no basar la decisión en que el piloto funcione gratis.
4. **Carga de imágenes:** limitar formatos/tamaño, comprimir imágenes y permitir texto alternativo; evitar depender de URLs de Unsplash en producción.
5. **Disponibilidad y publicación:** definir si el local puede guardar borradores y qué campos son obligatorios antes de publicar.
6. **Dominio y rutas:** mantener slugs estables para que los QR impresos no se rompan. El soporte de dominios personalizados se evalúa después.
7. **Pedidos futuros:** validar precio/disponibilidad en servidor y no confiar en importes enviados por el navegador.
8. **Accesibilidad:** navegación por teclado, foco visible, etiquetas de formulario, contraste suficiente y estados anunciados a lectores de pantalla.

