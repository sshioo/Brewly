# Brewly - Plataforma Multi-Cafetería

**Brewly** es una plataforma digital completa para cafeterías independientes que transforma la presencia física de cada local en una dirección propia con carta digital, panel de administración y herramientas de contacto. La versión piloto es **Mia Piura**, con expansión planeada a múltiples cafeterías.

El nombre "Brewly" combina "brew" (café) con el sufijo "-ly" que sugiere un estilo de vida elegante y accesible.

---

## 📋 RESUMEN EJECUTIVO

| Característica | Descripción |
|--------------|-------------|
| **Propósito** | Transformar cafeterías en marcas con presencia digital propia |
| **Piloto** | Mia Piura (por confirmar datos reales) |
| **Stack** | React 19 + Vite 7 + Tailwind CSS + Supabase + Rust/Axum |
| **Estilo** | Minimalista, editorial, paleta cafe-900/700/500/300 sobre crema `#fbf8f4` |
| **Animaciones** | Sobresa CSS + IntersectionObserver, `prefers-reduced-motion` respetado |
| **Toques IA** | OmniRoute para fallback automático de modelos de lenguaje |

---

## 🏗️ ARQUITECTURA

### Frontend (`clickcafe/`)
- **React 19 + Vite 7** - Build rápido, HMR instantáneo
- **React Router 7** - Navegación SPA: `/`, `/c/:slug`, `/admin`, `/admin/:slug`
- **Tailwind CSS 3** - Estilo utilitario-first, paleta `cafe-900/700/500/300` sobre `#fbf8f4`
- **Instrument Serif + DM Sans** - Tipografía serif para headers, sans para cuerpo
- **Animaciones CSS** - Movement sobrio, `prefers-reduced-motion` respetado
- **OmniRoute** - Gateway IA con auto-fallback a múltiples proveedores

### Backend (`clickcafe/backend/`)
- **Rust 1.101 + Axum** - API performática, seguridad por defecto
- **SQLx** - Migraciones y queries type-safe
- **JWT ES256** - Validación criptográfica de tokens
- **Row Level Security (RLS)** - Aislamiento por `venue_id`, nadie puede saltarse las políticas

### Base de Datos (`supabase/`)
- **PostgreSQL con RLS** - Row Level Security por `venue_id`
- **Auth** - Autenticación de usuarios admin
- **Storage** - Subida de imágenes y recursos

### Flujo de Datos
```
Foto del menú → Upload Supabase Storage → API Rust → PostgreSQL con RLS → Panel Admin → /c/:slug (public)
```

---

## 📱 PANTALLAS Y FLUJOS PRINCIPALES

### 1. Landing Page (`/`)
- **Hero editorial** - Lámina `MenuSheet` - la carta misma como pieza central
- **Cuatro secciones** - El cambio / Cómo funciona / Primera versión / Cierre
- **CTA principal** - "Quiero mi tienda" (WhatsApp) o "Entrar al panel" (si no hay número configurado)
- **Sin dispositivos, sin QR en hero** - Puremente editorial, enfoque en la carta
- **QR en banda contextual** - "Enlace y QR" sección abajo

### 2. Panel de Administración (`/admin/:slug`)
- **4 pestañas** - Perfil, Categorías, Productos, Publicar y QR
- **Perfil** - Datos del local, horarios, ubicación, redes sociales, tema visual
- **Categorías** - Organizar productos en grupos (Café, Tostados, Postres, etc.)
- **Productos** - Nombre, precio, descripción, foto, estado "agotado hoy"
- **Publicar** - Vista previa, publicar cambios, generar QR único por local

### 3. Vista Pública (`/c/:slug`)
- **Header** - Logo del local, enlaces ancla
- **Categorías filtradas** - Solo productos activos y publicados
- **Grid de productos** - Nombre, precio, descripción, indicador "Agotado hoy"
- **Información de contacto** - Dirección, teléfono, horarios de atención
- **Botón WhatsApp** - Si `VITE_WHATSAPP_NUMBER` está configurado
- **QR code** - Acceso rápido a la carta desde móvil

### 4. QR Banda (`QrDemo`)
- Posicionado en área contextual inferior
- Texto: "Escanea la carta • En un toque"
- QR dinámico que apunta a `/c/:slug`

---

## 🎨 DISEÑO Y UI/UX

### Paleta de Colores
| Nombre | HEX | Uso | Contraste (sobre #fbf8f4) |
|--------|-----|-----|---------------------------|
| **Creatma base** | `#fbf8f4` | Fondo general | — |
| **Cafe-900** | `#2b1a12` | Texto principal, | 6.03:1 / 6.19:1 ✅ |
| **Cafe-700** | `#5a3a24` | Accents, borders | 9.6:1 ✅ |
| **Cafe-500** | `#c98a3a` | Secondary accents | — |
| **Cafe-300** | `#e0b88f` | Hover states, disabled | — |

### Tipografía
- **Headings**: `Instrument Serif` - elegante, serif, para titulares y logos
- **Cuerpo**: `DM Sans` - grotesco moderno, legible en móvil
- **Tamaño base**: 16px, escalado armónico para headings
- **Jerarquía clara**: H1 > H2 > H3 > body text

### Movimiento y Animaciones
- **Sobrio y propósito**: Nada de "wow effects" innecesarios
- **Entrada escalonada**: Hero entra por pasos con `var(--reveal-delay)`
- **Subrayado de nav**: `.nav-link::after` con transición `0.22s`
- **Ambient drift**: Resplandor ambiental lento 12s, desactivado con `prefers-reduced-motion`
- **Revelado al scroll**: `useScrollReveal.js` - cada bloque entra UNA sola vez
- **Todos los efectos CSS**, sin JS animation libraries (GSAP/Lenis no adoptados)

### Touch Targets
- Mínimo `44px` altura para todos los botones y enlaces
- Focus-visible con outline `#5a3a24` offset 4px
- Contraste WCAG verificado en todos los componentes

---

## 📊 ESTADO ACTUAL DEL PROYECTO

### ✅ Completado
- Landing page Brewly en `/` (arquitectura multi-cafetería)
- Estructura CSS con tokens, CTA, focus, smooth scroll, textura menu-paper
- Menú editorial `MenuSheet` con textura, contraste verificado
- QR banda `QrDemo` con texto refinado
- Sistema de movimiento sobrio verificado (27 elementos `[data-reveal]`)
- Build `npm run build` ✅, lint `npm run lint` ✅, cargo check ✅
- `omniroute` instalado y corriendo en puerto 20128
- `.env.local` configurado con `VITE_API_BASE_URL=http://localhost:20128`
- Backend Rust `cargo check/build` ✅
- Favicon `icon-brewly.jpeg` configurado en `index.html`
- `BrandMark()` función usando `icon brewly.png` en lugar de SVG de taza

### ⚠️ Pendiente (Bloqueantes)
- **Backend/.env**: Configurado con credenciales de prueba, pero no conectado a PostgreSQL real
- **Migraciones Supabase**: Esquema `20261228000001_initial_schema.sql` listo para aplicar
- **RLS Isolation**: Script `supabase/tests/rls_isolation.sql` preparado pero no probado
- **VITE_WHATSAPP_NUMBER**: Placeholder en `.env.local`, requiere número real de Mia Piura
- **Datos Mia Piura**: Carta, fotos, horarios, categorías, productos - aún por confirmar
- **Panel admin datos reales**: Flow complete sin datos piloto

### 📅 Roadmap Restante
1. Aplicar migraciones Supabase + crear rol `clickcafe_api`
2. Probar RLS con dos locales (script `rls_isolation.sql`)
3. Configurar `VITE_WHATSAPP_NUMBER` real
4. Cargar datos reales de Mia Piura (perfil + categorías + productos)
5. Probar flujo completo: admin → publicar → vista pública `/c/mia-piura`
6. Conectar proveedores IA en OmniRoute para asistente virtual

---

## 👩‍🌾 INFORMACIÓN DEL PILOTO: MIA PIURA

### Datos por Confirmar
- **Nombre comercial**: Mia Piura
- **Ubicación**: Piura, Perú
- **Horarios**: Por definir (lunes a domingo?)
- **Menú/categorías**: Café, Tostados, Bebidas, Postres? Platos destacados?
- **Precio rango**: Queso, sándwiches, bebidas calientes/frías
- **WhatsApp número**: `VITE_WHATSAPP_NUMBER` comercial
- **Tema visual**: Paleta de colores preferida (dentro de cafe-900/700/500/300)
- **Fotos del menú**: Existentes para subir como carta digital
- **Dueño/editor**: Quién editará el panel admin

### Estructura de Datos Esperada (por `venue_id`)
```json
{
  "venue_id": "uuid-mia-piura",
  "name": "Mia Piura",
  "slug": "mia-piura",
  "description": "Café especial y postres caseros en Piura",
  "phone": "+51 XX XXX XXXX",
  "address": "Dirección específica, Piura",
  "hours": "Lun-Dom 08:00 - 20:00",
  "instagram": "@mia.piura",
  "website": null,
  "theme": {
    "primary": "cafe-700",
    "accent": "cafe-500",
    "background": "#fbf8f4"
  },
  "is_published": true,
  "categories": [
    {"id": "cat-1", "name": "Café", "isActive": true, "isPublished": true},
    {"id": "cat-2", "name": "Tostados", "isActive": true, "isPublished": true},
    {"id": "cat-3", "name": "Postres", "isActive": true, "isPublished": true}
  ],
  "products": [
    {"id": "prod-1", "name": "Café Negro", "priceCents": 1500, "description": "Café de origen single origin", "soldOut": false, "imageUrl": "..."},
    {"id": "prod-2", "name": "Croissant", "priceCents": 2500, "description": "Croissant recién horneado", "soldOut": false, "imageUrl": "..."}
  ]
}
```

---

## 📁 ESTRUCTURA DEL PROYECTO

```
clickcafe/
├── src/              # Frontend React + Vite
│   ├── pages/        # Rutas principales
│   │   ├── LandingPage.jsx  # Landing page principal
│   │   ├── AdminDashboardPage.jsx  # Dashboard admin
│   │   ├── AdminVenuePage.jsx  # Gestión de local
│   │   ├── StorefrontPage.jsx  # Vista pública
│   │   └── AdminLoginPage.jsx  # Login admin
│   ├── components/   # Componentes reutilizables
│   │   └── landing/    # Componentes de landing
│   │       ├── MenuSheet.jsx     # Lámina editorial del hero
│   │       ├── QrDemo.jsx        # QR banda contextual
│   │       └── useScrollReveal.jsx  # IntersectionObserver
│   ├── services/     # API services
│   │   └── venueRepository.js  # CRUD y enrutamiento
│   ├── context/      # Auth context
│   ├── lib/          # Utilidades (contact, format)
│   └── index.css     # Estilos globales
│
├── backend/          # API Rust + Axum
│   ├── src/          # Código fuente Rust
│   ├── migrations/   # Migraciones SQL
│   ├── supabase/     # Configuración Supabase
│   ├── .env.example  # Variables de ejemplo
│   └── .env          # Variables de configuración (crear)
│
├── supabase/         # Base de datos
│   ├── migrations/   # Migraciones SQL iniciales
│   ├── tests/        # Pruebas RLS isolation
│   └── seed.sql      # Datos de semilla
│
├── public/           # Archivos públicos
│   ├── hero.jpg      # Hero image (pending)
│   ├── hero.png      # Hero PNG (pending)
│   ├── banner.jpeg   # Banner principal (pending)
│   ├── icon-brewly.jpeg  # Favicon ✅
│   └── vite.svg      # Vite favicon
│
├── index.html        # HTML principal (con favicon y meta tags)
├── package.json      # Dependencias npm
├── tailwind.config.js # Configuración Tailwind
├── vite.config.js    # Configuración Vite
└── README.md         # Esta documentación
```

---

## ⚙️ CONFIGURACIÓN LOCAL

### 1. Variables de Entorno
Copiar `.env.example` a `.env.local` y completar:

```bash
# Supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_tu_clave

# API Rust (OmniRoute)
VITE_API_BASE_URL=http://localhost:20128
VITE_WHATSAPP_NUMBER=  # Dejar vacío o configurar después
VITE_DEFAULT_MODEL=auto

# OmniRoute (IA gateway)
OMNIROUTE_QUOTA_AWARE_ROUTING=1
OMNIROUTE_ESTIMATOR_CALIBRATION=on
DEFAULT_MODEL=auto
```

### 2. Frontend
```bash
npm ci
npm run dev
```

### 3. Backend
```bash
cd backend
cp .env.example .env  # Completa con tus credenciales
supabase migration up  # Aplicar migraciones
cargo run  # Ejecutar API
```

### 4. Rutas Principales
- `/c/:slug` - tienda pública del local (ejemplo: `/c/mia-piura`)
- `/admin` - inicio de sesión y lista de locales autorizados
- `/admin/:slug` - editor de perfil, categorías, productos, publicación y QR
- `/admin/:slug/preview` - vista previa privada (incluye borradores y productos agotados)

---

## 🛠️ COMANDOS DISPONIBLES

```bash
# Build y calidad
npm run build     # Build producción
npm run lint      # Lint ESLint
npm run preview   # Preview producción local

# Desarrollo
npm run dev       # Servidor de desarrollo (localhost:5173)

# Backend
cd backend && cargo check    # Verificar Rust
cd backend && cargo build    # Build Rust
cd backend && cargo test     # Ejecutar tests Rust
```

---

## 📦 PLAN DE DESARROLLO

### Fases Actuales
| Fase | Estado | Descripción |
|------|--------|-------------|
| **Fase 1** | ✅ Completado | Landing page, UI base, arquitectura multi-cafetería |
| **Fase 2** | 🟡 En curso | Backend Supabase, RLS, migraciones, datos piloto |
| **Fase 3** | ⏳ Pendiente | Datos reales Mia Piura, WhatsApp, panel admin completo |
| **Fase 4** | ⏳ Pendiente | Integración IA OmniRoute, nuevas funcionalidades |

### Próximas Etapas
- Confirmar datos reales de Mia Piura
- Aplicar migraciones RLS y probar aislamiento
- Configurar WhatsApp CTA real
- Conectar proveedores de IA con fallback automático
- Expander a segunda cafetería piloto

---

## 📞 SOPORTE Y CONTACTO

Para dudas o consultas sobre el proyecto:

- **Issue tracking**: Revisar docs/ARQUITECTURA.md para decisiones arquitectónicas
- **Architectural decisions**: Consultar ADR-001 a ADR-008 en docs/ARQUITECTURA.md
- **Piloto Mia Piura**: Datos por confirmar, contactar con el responsable del proyecto

---

**Brewly** - Tu carta digital, tu dirección propia. Cada cafetería mantiene sus datos separados y su estilo, sin rehacer una web desde cero cada vez que sumas un nuevo local.