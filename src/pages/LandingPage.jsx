import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BusinessArt from '../components/landing/BusinessArt'
import MenuSheet from '../components/landing/MenuSheet'
import QrDemo from '../components/landing/QrDemo'
import { BUSINESS_TYPES } from '../data/businessTypes'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { getWhatsappUrl, isWhatsappConfigured } from '../lib/contact'

const PLATFORM_ROWS = [
  {
    title: 'Una carta que el local maneja solo',
    description:
      'Categorías, productos, precios, descripciones y disponibilidad se editan desde un panel sencillo. Si algo se agota, se marca en segundos y deja de mostrarse al público.',
  },
  {
    title: 'Todo lo que el cliente necesita, junto',
    description:
      'Dirección, teléfono, WhatsApp, redes y horarios viven en la misma página. El cliente no tiene que buscar entre mensajes antiguos ni preguntar por el menú.',
  },
  {
    title: 'Vista previa antes de estar visible',
    description:
      'Cada cambio se puede revisar tal como se verá en el teléfono. Nada se publica hasta que el local decide que está listo.',
  },
]

const BEFORE = [
  'La carta se pierde entre fotos y mensajes',
  'Los precios quedan desactualizados',
  'Hay que reenviar el menú a cada persona',
  'Cambiar un producto depende de un tercero',
]

const AFTER = [
  'Un enlace fijo que siempre abre igual',
  'La carta y los horarios están al día',
  'Un QR listo para mesas, ventanas y redes',
  'El local edita su contenido cuando quiere',
]

const STEPS = [
  {
    number: '01',
    title: 'Registras tu negocio',
    description: 'Pones el nombre, la ubicación y el tipo de negocio. Tu página se arma sola y nosotros verificamos los datos.',
  },
  {
    number: '02',
    title: 'Pones tu carta',
    description: 'Cambias los productos de muestra por los tuyos, con tus fotos y precios.',
  },
  {
    number: '03',
    title: 'Revisas y publicas',
    description: 'Ves el resultado en el celular, das el visto bueno y compartes el enlace y el QR.',
  },
]

const SECTIONS = [
  ['#rubros', 'Para quién'],
  ['#plataforma', 'Plataforma'],
  ['#como-funciona', 'Cómo funciona'],
  ['#contacto', 'Contacto'],
]

function BrandMark() {
  return (
    <img
      src="/logo-brewly.png"
      alt="Brewly"
      className="h-14 w-14 rounded-lg"
    />
  )
}

function PrimaryCta({ className = 'cta-primary' }) {
  return (
    <Link to="/admin?modo=registro" className={className}>
      Crear mi página
    </Link>
  )
}

export default function LandingPage() {
  useScrollReveal()
  const [menuOpen, setMenuOpen] = useState(false)
  const [business, setBusiness] = useState(BUSINESS_TYPES[0])

  useEffect(() => {
    document.title = 'Brewly | La página digital de tu negocio'
  }, [])

  return (
    <div className="landing min-h-screen bg-[#fbf8f4] text-cafe-900 antialiased">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cafe-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Ir al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-cafe-900/10 bg-[#fbf8f4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1">
            <BrandMark />
            <span className="font-display text-2xl leading-none tracking-tight max-[379px]:sr-only">Brewly</span>
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-9 text-[13px] text-cafe-900/70 md:flex">
            {SECTIONS.map(([href, label]) => (
              <a key={href} href={href} className="nav-link inline-flex min-h-[44px] items-center transition hover:text-cafe-900">{label}</a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link to="/admin" className="hidden min-h-[44px] items-center px-3 text-[13px] font-medium hover:underline md:inline-flex">
              Entrar
            </Link>
            <PrimaryCta className="cta-primary !px-4 sm:!px-6" />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMenuOpen(!menuOpen)}
              className="grid h-11 w-11 place-items-center rounded-full border border-cafe-900/20 md:hidden"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d={menuOpen ? 'M4 4l12 12M16 4L4 16' : 'M3 6h14M3 10h14M3 14h14'} />
              </svg>
            </button>
          </div>
        </div>
        <nav
          id="menu-movil"
          aria-label="Menú"
          hidden={!menuOpen}
          onClick={(event) => event.target.closest('a') && setMenuOpen(false)}
          className="border-t border-cafe-900/10 px-5 py-2 md:hidden"
        >
          {[...SECTIONS, ['/admin', 'Entrar a mi panel']].map(([href, label]) => (
            <a key={href} href={href} className="flex min-h-[48px] items-center text-base">{label}</a>
          ))}
        </nav>
      </header>

      <main id="contenido">
        {/* Hero: la vista previa cambia con el rubro elegido */}
        <section className="transition-colors duration-500" style={{ backgroundColor: business.theme.background }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-20">
            <div className="min-w-0">
              <h1 className="font-display text-[3.1rem] leading-[0.98] tracking-tight sm:text-6xl lg:text-[4.6rem]">
                Tu{' '}
                <span className="italic transition-colors duration-500" style={{ color: business.theme.primary }}>
                  negocio
                </span>
                , en una página que se siente tuya
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-cafe-900/75">
                Para restaurantes, heladerías, juguerías, cafeterías y más. Carta, precios, horarios y contacto
                en un solo enlace que tú actualizas cuando quieras.
              </p>

              <p id="rubro-label" className="mt-8 text-sm font-medium">Elige tu rubro y mira cómo se vería</p>
              <div role="group" aria-labelledby="rubro-label" className="mt-3 flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((type) => {
                  const selected = type.id === business.id
                  return (
                    <button
                      key={type.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setBusiness(type)}
                      className={`min-h-[44px] rounded-full px-4 text-sm font-medium transition-colors ${
                        selected ? 'text-white' : 'bg-white/80 text-cafe-900 hover:bg-white'
                      }`}
                      style={selected ? { backgroundColor: type.theme.primary } : undefined}
                    >
                      {type.name}
                    </button>
                  )
                })}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                <PrimaryCta />
                <Link to={`/plantillas/${business.id}`} className="inline-flex min-h-[44px] items-center text-sm font-medium underline decoration-cafe-900/30 underline-offset-4 hover:decoration-cafe-900">
                  Ver la tienda completa
                </Link>
              </div>
            </div>

            <div className="min-w-0">
              <MenuSheet business={business} />
              <p className="mt-4 text-center text-sm text-cafe-900/70">Ejemplo con datos de muestra</p>
            </div>
          </div>
        </section>

        {/* Rubros */}
        <section id="rubros" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 data-reveal className="max-w-3xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Si tienes una carta, tienes un lugar aquí
            </h2>
            <p data-reveal className="mt-5 max-w-xl text-base leading-relaxed text-cafe-900/70">
              Cada negocio ordena sus productos a su manera y usa sus propios colores.
            </p>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {BUSINESS_TYPES.map((type) => (
                <li
                  key={type.id}
                  className="flex items-center gap-5 rounded-3xl p-6"
                  style={{ backgroundColor: type.theme.background }}
                >
                  <BusinessArt type={type.id} primary={type.theme.primary} accent={type.theme.accent} className="h-20 w-20 shrink-0" />
                  <div>
                    <h3 className="font-display text-2xl" style={{ color: type.theme.primary }}>{type.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-cafe-900/75">{type.menuIdeas}</p>
                  </div>
                </li>
              ))}
              <li className="flex flex-col justify-center rounded-3xl bg-cafe-900 p-6 text-[#fbf8f4]">
                <h3 className="font-display text-2xl">¿Otro rubro?</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#fbf8f4]/80">
                  Pastelerías, sangucherías, food trucks o bares: las categorías las defines tú.
                </p>
              </li>
            </ul>
          </div>
        </section>

        {/* Plataforma */}
        <section id="plataforma" className="scroll-mt-20 py-24 sm:py-32">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div data-reveal className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                Todo lo que tu local necesita, <span className="italic">nada que sobre</span>
              </h2>
              <p className="mt-6 max-w-sm text-base leading-relaxed text-cafe-900/70">
                Clara para quien visita, sencilla para quien administra. Pedidos en línea y pagos
                llegarán en una siguiente etapa.
              </p>
            </div>

            <div className="border-t border-cafe-900/10">
              {PLATFORM_ROWS.map((row, index) => (
                <article key={row.title} data-reveal style={{ '--reveal-delay': `${index * 80}ms` }} className="border-b border-cafe-900/10 py-9">
                  <h3 className="text-lg font-medium tracking-tight sm:text-xl">{row.title}</h3>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-cafe-900/70">
                    {row.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Antes / ahora */}
        <section className="border-y border-cafe-900/10 bg-white py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div data-reveal className="max-w-2xl">
              <h2 className="border-l border-cafe-700/40 pl-5 font-display text-4xl leading-[1.08] tracking-tight sm:pl-7 sm:text-5xl">
                De una foto en el chat a <span className="italic">una dirección propia</span>
              </h2>
            </div>

            <div className="mt-14 grid gap-12 md:grid-cols-2 md:gap-16">
              <div data-reveal>
                <p className="border-b border-cafe-900/10 pb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-cafe-900/70">
                  Antes
                </p>
                <ul className="mt-6 space-y-4">
                  {BEFORE.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base text-cafe-900/70">
                      <span aria-hidden="true" className="mt-0.5 text-cafe-900/35">—</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div data-reveal style={{ '--reveal-delay': '100ms' }} className="md:border-l md:border-cafe-700/25 md:pl-10">
                <p className="border-b border-cafe-700/25 pb-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-cafe-700">
                  Con Brewly
                </p>
                <ul className="mt-6 space-y-4">
                  {AFTER.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base text-cafe-900">
                      <span aria-hidden="true" className="mt-0.5 text-cafe-700">✦</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-20 py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                  Tres pasos, y tu tienda está lista
                </h2>
              </div>
              <p className="max-w-xs text-base leading-relaxed text-cafe-900/70">
                La plantilla pone la estructura; tú decides cuándo publicar.
              </p>
            </div>

            <ol className="mt-16 grid gap-10 border-t border-cafe-900/10 pt-10 md:grid-cols-3 md:gap-12">
              {STEPS.map((step, index) => (
                <li key={step.number} data-reveal style={{ '--reveal-delay': `${index * 90}ms` }}>
                  <span className="font-display text-5xl leading-none text-cafe-700/60" aria-hidden="true">{step.number}</span>
                  <h3 className="mt-6 text-base font-medium">{step.title}</h3>
                  <p className="mt-2.5 text-base leading-relaxed text-cafe-900/70">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Enlace y QR, en su contexto */}
        <section className="border-y border-cafe-900/10 bg-white py-14 sm:py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-9 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div data-reveal className="max-w-xl">
              <h2 className="font-display text-3xl leading-[1.08] tracking-tight sm:text-4xl">
                Un solo acceso, en el bolsillo o en la mesa
              </h2>
              <p className="mt-3 text-base leading-relaxed text-cafe-900/70">
                Comparte la dirección de tu local por WhatsApp o redes, y coloca el QR impreso donde
                tus clientes lo vean. Siempre abre la carta actualizada.
              </p>
            </div>
            <div data-reveal style={{ '--reveal-delay': '120ms' }}>
              <QrDemo />
            </div>
          </div>
        </section>

        {/* Cierre */}
        <section id="contacto" className="scroll-mt-20 relative overflow-hidden bg-cafe-900 py-20 text-[#fbf8f4] sm:py-28">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(196,138,58,0.22),transparent_68%)]" />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div data-reveal className="max-w-2xl">
              <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                Una identidad propia, sobre una plataforma que <span className="italic text-cafe-300">crece contigo</span>
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-[#fbf8f4]/70">
                Cada negocio mantiene su estilo y sus datos separados, sin rehacer una web desde cero
                cada vez que sumas un nuevo local.
              </p>
            </div>
            <div data-reveal style={{ '--reveal-delay': '120ms' }} className="flex shrink-0 flex-col items-center gap-7">
              <img
                src="/logo-brewly-claro.png"
                alt="Brewly, plataforma multigastronómica"
                width="520"
                height="360"
                loading="lazy"
                className="h-auto w-60"
              />
              <PrimaryCta className="cta-inverse" />
              <Link to="/admin" className="cta-inverse-outline">
                Entrar al panel
              </Link>
              {isWhatsappConfigured && (
                <a href={getWhatsappUrl()} target="_blank" rel="noopener noreferrer" className="cta-inverse-outline">
                  Hablar por WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-cafe-900/10 bg-[#fbf8f4]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-9 text-[13px] text-cafe-900/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <span className="font-display text-lg text-cafe-900">Brewly</span>
          </div>
          <nav aria-label="Enlaces del pie" className="flex flex-wrap items-center gap-x-6">
            <a href="#plataforma" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Plataforma</a>
            <a href="#como-funciona" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Cómo funciona</a>
            <a href="#contacto" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Contacto</a>
            <Link to="/admin" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Panel</Link>
            <Link to="/privacidad" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Privacidad</Link>
            <Link to="/terminos" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Términos</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
