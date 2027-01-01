import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Phone from '../components/landing/Phone'
import PosterDemo from '../components/landing/PosterDemo'
import RubroCard from '../components/store/RubroCard'
import { BUSINESS_TYPES } from '../data/businessTypes'
import { PLANTILLA_OTRO } from '../data/plantillas'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { getWhatsappUrl, isWhatsappConfigured } from '../lib/contact'

const STEPS = [
  { title: 'Registras tu negocio', description: 'Nombre, ubicación y rubro. Tu página se arma sola y nosotros verificamos los datos.' },
  { title: 'Pones tu carta', description: 'Cambias los productos de muestra por los tuyos, con tus fotos y precios.' },
  { title: 'Revisas y publicas', description: 'La ves como la verá tu cliente y compartes tu enlace y tu QR.' },
]

const ORDER = ['1 x Una bola: S/ 6.00', '2 x Dos bolas: S/ 20.00', '1 x Copa de fresa: S/ 15.00']

const SECTIONS = [
  ['#rubros', 'Para quién'],
  ['#plataforma', 'Qué incluye'],
  ['#como-funciona', 'Cómo funciona'],
  ['#contacto', 'Contacto'],
]

// Si no hay ancho para el nombre, el recorte deja solo el símbolo.
function BrandLogo() {
  return (
    <img
      src="/logo-brewly-horizontal.png"
      alt="Brewly"
      width="556"
      height="142"
      className="h-9 w-auto object-cover object-left max-[389px]:w-9 sm:h-11"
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

      {/* Toma el color de la portada: barra y portada se leen como una sola pieza. */}
      <header className="sticky top-0 z-40 transition-colors duration-500" style={{ backgroundColor: business.theme.background }}>
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3 sm:px-8 sm:py-4">
          <Link to="/" className="inline-flex min-h-[44px] shrink-0 items-center">
            <BrandLogo />
          </Link>

          <nav aria-label="Navegación principal" className="ml-8 hidden items-center gap-8 text-[15px] font-medium lg:flex">
            {SECTIONS.map(([href, label]) => (
              <a key={href} href={href} className="nav-link inline-flex min-h-[44px] items-center whitespace-nowrap">{label}</a>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link to="/admin" className="hidden min-h-[44px] items-center rounded-full px-4 text-[15px] font-medium transition hover:bg-cafe-900/5 lg:inline-flex">
              Entrar
            </Link>
            <PrimaryCta className="cta-primary !px-4 sm:!px-6" />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMenuOpen(!menuOpen)}
              className="grid h-11 w-11 place-items-center rounded-full border border-cafe-900/20 lg:hidden"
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
          className="border-t border-cafe-900/10 px-5 py-2 sm:px-8 lg:hidden"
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
              <Phone
                key={business.id}
                src={`/inicio/tienda-${business.id}.webp`}
                alt={`Tienda de muestra de ${business.exampleName} en un celular`}
                fetchPriority="high"
                className="scene-in mx-auto w-[17rem] sm:w-[19rem]"
              />
              <p className="mt-5 text-center text-sm text-cafe-900/75">Negocio de ejemplo</p>
            </div>
          </div>
        </section>

        {/* Rubros */}
        <section id="rubros" className="scroll-mt-20 overflow-hidden bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 data-reveal className="max-w-3xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Si tienes una carta, tienes un lugar aquí
            </h2>
            <p data-reveal className="mt-5 max-w-xl text-base leading-relaxed text-cafe-900/70">
              Cada negocio ordena sus productos a su manera y usa sus propios colores.
            </p>
            {/* En celular se deslizan hacia el lado para no alargar la página. */}
            <ul className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {BUSINESS_TYPES.map((type) => (
                <li key={type.id} className="w-[17rem] shrink-0 snap-start sm:w-auto">
                  <RubroCard id={type.id} name={type.name} detail={type.menuIdeas} theme={type.theme} to={`/plantillas/${type.id}`} />
                </li>
              ))}
              <li className="w-[17rem] shrink-0 snap-start sm:w-auto">
                <RubroCard
                  id="otro"
                  name="¿Otro rubro?"
                  detail="Pastelerías, food trucks o bares: las categorías las defines tú."
                  theme={PLANTILLA_OTRO.theme}
                  to="/admin?modo=registro"
                />
              </li>
            </ul>
          </div>
        </section>

        {/* Qué incluye: se muestra, no se explica */}
        <section id="plataforma" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 data-reveal className="max-w-3xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Tus clientes piden. <span className="italic">Tú lo manejas todo.</span>
            </h2>

            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              <article data-reveal className="relative flex flex-col overflow-hidden rounded-3xl bg-[#edf5df] px-6 pt-8 sm:px-10 sm:pt-10 lg:row-span-2">
                <h3 className="font-display text-4xl leading-none tracking-tight text-[#245a28]">El pedido llega a tu WhatsApp</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-cafe-900/80">
                  Ya escrito y con el total. Tú confirmas y coordinas el pago.
                </p>
                <div className="relative mx-auto mt-8 h-[27rem] w-full max-w-sm sm:h-[32rem] lg:mt-auto lg:h-[39rem]">
                  <Phone src="/inicio/pedido.webp" alt="Pedido de muestra con tres productos, el total y el botón para enviarlo por WhatsApp" loading="lazy" className="absolute left-0 top-0 w-[15.5rem] sm:w-[19rem]" />
                  <div className="absolute right-0 top-[13rem] w-[13.5rem] rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-4 text-sm leading-snug shadow-[0_16px_36px_-12px_rgba(43,26,18,0.5)] sm:top-[17rem] sm:w-60">
                    <p>Hola, quiero hacer un pedido en <strong>Heladería La Plaza</strong>:</p>
                    <ul className="mt-2">
                      {ORDER.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                    <p className="mt-2 font-bold">Total: S/ 41.00</p>
                  </div>
                </div>
              </article>

              <article data-reveal className="overflow-hidden rounded-3xl bg-[#fdebf1] pl-6 pt-8 sm:pl-10 sm:pt-10">
                <h3 className="pr-6 font-display text-4xl leading-none tracking-tight text-[#9c2852]">Cambias un precio y listo</h3>
                <p className="mt-3 max-w-md pr-6 text-base leading-relaxed text-cafe-900/80">
                  ¿Se acabó algo? Lo apagas con un toque y deja de verse.
                </p>
                <img
                  src="/inicio/panel.webp"
                  alt="Panel de productos con precios y un interruptor para marcar lo agotado"
                  width="1120"
                  height="960"
                  loading="lazy"
                  className="mt-8 block h-60 w-full rounded-tl-3xl object-cover object-left-top shadow-[0_0_50px_-14px_rgba(43,26,18,0.45)] sm:h-72"
                />
              </article>

              <article data-reveal className="flex items-start gap-5 overflow-hidden rounded-3xl bg-[#fdf0d3] px-6 pt-8 max-sm:flex-col sm:gap-8 sm:px-10 sm:pt-10">
                <div className="min-w-0 flex-1 sm:pb-10">
                  <h3 className="font-display text-4xl leading-none tracking-tight text-[#8a4210]">Tu cartel con QR, listo para imprimir</h3>
                  <p className="mt-3 text-base leading-relaxed text-cafe-900/80">
                    Para la vitrina o las mesas. Escanea este: abre una tienda de muestra.
                  </p>
                </div>
                <div className="w-56 shrink-0 self-center overflow-hidden rounded-t-2xl shadow-[0_16px_44px_-14px_rgba(43,26,18,0.5)] sm:w-60 sm:self-end">
                  <PosterDemo />
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como-funciona" className="scroll-mt-20 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 data-reveal className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Tres pasos, y tu tienda está lista
            </h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-12">
              {STEPS.map((step, index) => (
                <li key={step.title} data-reveal style={{ '--reveal-delay': `${index * 90}ms` }} className="flex gap-5 md:block">
                  <span className="w-8 shrink-0 font-display text-5xl leading-none text-cafe-700" aria-hidden="true">{index + 1}</span>
                  <div className="md:mt-5">
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-base leading-relaxed text-cafe-900/75">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Cierre */}
        <section id="contacto" className="scroll-mt-20 relative overflow-hidden bg-cafe-900 py-16 text-[#fbf8f4] sm:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(196,138,58,0.22),transparent_68%)]" />
          <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div data-reveal className="max-w-2xl">
              <h2 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                Tu carta merece <span className="italic text-cafe-300">su propia dirección</span>
              </h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#fbf8f4]/80">
                Ármala hoy con los productos de muestra y publícala cuando te guste.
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
          <BrandLogo />
          <nav aria-label="Enlaces del pie" className="flex flex-wrap items-center gap-x-6">
            <a href="#plataforma" className="inline-flex min-h-[44px] items-center transition hover:text-cafe-900">Qué incluye</a>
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
