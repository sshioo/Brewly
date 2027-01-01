import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import BusinessScene from '../components/landing/BusinessScene'
import Phone from '../components/landing/Phone'
import PosterDemo from '../components/landing/PosterDemo'
import RubroCard from '../components/store/RubroCard'
import { getIdentidad } from '../data/identidades'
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

// Alto de cada arco del cierre. En celular solo caben los tres del centro.
// En celular van dos arriba y tres abajo; desde 640px, los cinco en fila.
const ARCHES = [
  'col-span-3 h-52 rounded-t-[12rem] max-sm:rounded-b-[3rem] sm:h-40 lg:h-56',
  'col-span-3 h-52 rounded-t-[12rem] max-sm:rounded-b-[3rem] sm:h-48 lg:h-[17rem]',
  'col-span-2 h-36 rounded-t-full sm:h-56 lg:h-80',
  'col-span-2 h-40 rounded-t-full sm:h-48 lg:h-[17rem]',
  'col-span-2 h-36 rounded-t-full sm:h-40 lg:h-56',
]

const SECTIONS = [
  ['#rubros', 'Para quién'],
  ['#plataforma', 'Qué incluye'],
  ['#como-funciona', 'Cómo funciona'],
  ['#contacto', 'Contacto'],
]

function PrimaryCta({ rubro, className = 'cta-primary' }) {
  return (
    <Link to={`/admin?modo=registro${rubro ? `&rubro=${rubro}` : ''}`} className={className}>
      Crear mi página
    </Link>
  )
}

export default function LandingPage() {
  useScrollReveal()
  const [menuOpen, setMenuOpen] = useState(false)
  // Solo un rubro tocado por la persona llega marcado al registro; el primero es de muestra.
  const [chosen, setChosen] = useState(null)
  const business = chosen ?? BUSINESS_TYPES[0]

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
            {/* Si no hay ancho para el nombre, el recorte deja solo el símbolo. */}
            <BrandLogo className="object-cover object-left max-[389px]:w-9" />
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
            <PrimaryCta rubro={chosen?.id} className="cta-primary !px-4 sm:!px-6" />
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
        {/* Portada: la escena 3D cambia con el rubro elegido */}
        <section className="relative overflow-hidden transition-colors duration-500" style={{ backgroundColor: business.theme.background }}>
          <div className="mx-auto grid max-w-6xl px-5 pb-24 pt-10 sm:px-8 lg:min-h-[calc(100svh-1.75rem)] lg:grid-cols-[1fr_1.05fr] lg:content-center lg:gap-x-6 lg:pb-28 lg:pt-6">
            <div className="min-w-0 lg:self-end">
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
            </div>

            <BusinessScene
              business={business}
              className="mx-auto -my-2 aspect-square w-full max-w-[30rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:-mr-10 lg:my-0 lg:w-[calc(100%+2.5rem)] lg:max-w-none"
            />

            <div className="min-w-0 lg:self-start">
              <p id="rubro-label" className="text-sm font-medium lg:mt-8">Elige tu rubro y mira qué pasa</p>
              <div role="group" aria-labelledby="rubro-label" className="mt-3 flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((type) => {
                  const selected = type.id === business.id
                  return (
                    <button
                      key={type.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setChosen(type)}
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
                <PrimaryCta rubro={chosen?.id} />
                <Link to={`/plantillas/${business.id}`} className="inline-flex min-h-[44px] items-center text-sm font-medium underline decoration-cafe-900/30 underline-offset-4 hover:decoration-cafe-900">
                  Ver la tienda completa
                </Link>
              </div>
            </div>
          </div>
          <a
            href="#rubros"
            aria-label="Ver más"
            className="absolute bottom-[3.75rem] left-1/2 hidden h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-cafe-900/25 transition-colors hover:bg-white/60 lg:grid"
          >
            <svg viewBox="0 0 20 20" className="baja h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3v13M4.5 10.5 10 16l5.5-5.5" />
            </svg>
          </a>
        </section>

        {/* Rubros: sube sobre la portada, que en computadora llena la pantalla hasta este borde. */}
        <section id="rubros" className="relative z-10 -mt-12 scroll-mt-16 overflow-clip rounded-t-[3rem] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 data-reveal className="max-w-3xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Si tienes una carta, tienes un lugar aquí
            </h2>
            <p data-reveal className="mt-5 max-w-xl text-base leading-relaxed text-cafe-900/70">
              Cada negocio ordena sus productos a su manera y usa sus propios colores.
            </p>
            <ul className="al-bajar-baraja mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {BUSINESS_TYPES.map((type, index) => (
                <li key={type.id} style={{ '--i': index }} className="al-bajar-tarjeta">
                  <RubroCard id={type.id} name={type.name} detail={type.menuIdeas} theme={type.theme} to={`/plantillas/${type.id}`} />
                </li>
              ))}
              <li style={{ '--i': BUSINESS_TYPES.length }} className="al-bajar-tarjeta">
                <RubroCard
                  id="otro"
                  name="¿Otro rubro?"
                  detail="Pastelerías, food trucks o bares: las categorías las defines tú."
                  theme={PLANTILLA_OTRO.theme}
                  to="/admin?modo=registro&rubro=otro"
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
              <article data-reveal className="al-bajar relative flex flex-col overflow-hidden rounded-3xl bg-[#edf5df] px-6 pt-8 sm:px-10 sm:pt-10 lg:row-span-2">
                <h3 className="font-display text-4xl leading-none tracking-tight text-[#245a28]">El pedido llega a tu WhatsApp</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-cafe-900/80">
                  Ya escrito y con el total. Tú confirmas y coordinas el pago.
                </p>
                <div className="relative mx-auto mt-8 h-[27rem] w-full max-w-sm sm:h-[32rem] lg:mt-auto lg:h-[39rem]">
                  <Phone src="/inicio/pedido.webp" alt="Pedido de muestra con tres productos, el total y el botón para enviarlo por WhatsApp" loading="lazy" className="al-bajar-sube absolute left-0 top-0 w-[15.5rem] sm:w-[19rem]" />
                  <div className="al-bajar-mensaje absolute right-0 top-[13rem] w-[13.5rem] rounded-2xl rounded-tr-sm bg-[#d9fdd3] p-4 text-sm leading-snug shadow-[0_16px_36px_-12px_rgba(43,26,18,0.5)] sm:top-[17rem] sm:w-60">
                    <p>Hola, quiero hacer un pedido en <strong>Heladería La Plaza</strong>:</p>
                    <ul className="mt-2">
                      {ORDER.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                    <p className="mt-2 font-bold">Total: S/ 41.00</p>
                  </div>
                </div>
              </article>

              <article data-reveal className="al-bajar overflow-hidden rounded-3xl bg-[#fdebf1] pl-6 pt-8 sm:pl-10 sm:pt-10">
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
                  className="al-bajar-entra mt-8 block h-60 w-full rounded-tl-3xl object-cover object-left-top shadow-[0_0_50px_-14px_rgba(43,26,18,0.45)] sm:h-72"
                />
              </article>

              <article data-reveal className="al-bajar flex items-start gap-5 overflow-hidden rounded-3xl bg-[#fdf0d3] px-6 pt-8 max-sm:flex-col sm:gap-8 sm:px-10 sm:pt-10">
                <div className="min-w-0 flex-1 sm:pb-10">
                  <h3 className="font-display text-4xl leading-none tracking-tight text-[#8a4210]">Tu cartel con QR, listo para imprimir</h3>
                  <p className="mt-3 text-base leading-relaxed text-cafe-900/80">
                    Para la vitrina o las mesas. Escanea este: abre una tienda de muestra.
                  </p>
                </div>
                <div className="al-bajar-cartel w-56 shrink-0 self-center overflow-hidden rounded-t-2xl shadow-[0_16px_44px_-14px_rgba(43,26,18,0.5)] sm:w-60 sm:self-end">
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
            <ol className="al-bajar pasos mt-10 grid gap-8 md:grid-cols-3 md:gap-12">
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

        {/* Cierre: los arcos repiten el del logo */}
        <section id="contacto" className="scroll-mt-20 overflow-clip bg-cafe-900 pt-16 text-[#fbf8f4] sm:pt-24">
          <div className="mx-auto max-w-6xl px-5 text-center sm:px-8">
            <h2 data-reveal className="mx-auto max-w-4xl text-balance font-display text-[3.1rem] leading-[0.98] tracking-tight sm:text-7xl lg:text-[5.5rem]">
              Tu carta merece <span className="italic text-cafe-300 sm:block">su propia dirección</span>
            </h2>
            <p data-reveal className="mx-auto mt-6 max-w-md text-balance text-lg leading-relaxed text-[#fbf8f4]/80">
              Ármala hoy con los productos de muestra y publícala cuando te guste.
            </p>
            <div data-reveal className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <PrimaryCta rubro={chosen?.id} className="cta-inverse" />
              <Link to="/admin" className="cta-inverse-outline">
                Entrar al panel
              </Link>
              {isWhatsappConfigured && (
                <a href={getWhatsappUrl()} target="_blank" rel="noopener noreferrer" className="cta-inverse-outline">
                  Hablar por WhatsApp
                </a>
              )}
            </div>

            <div className="al-bajar mt-24 grid grid-cols-6 items-end gap-x-3 gap-y-16 sm:mt-28 sm:grid-cols-5 sm:[&>*]:col-span-1 lg:gap-x-5">
              {BUSINESS_TYPES.map((type, index) => (
                <Link
                  key={type.id}
                  to={`/plantillas/${type.id}`}
                  aria-label={`${type.name}: ver tienda de muestra`}
                  data-reveal
                  style={{ '--orden': Math.abs(index - 2), backgroundColor: type.theme.background }}
                  className={`al-bajar-arco group relative focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:!outline-[#fbf8f4] ${ARCHES[index]}`}
                >
                  <span className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-5 group-hover:scale-110 group-focus-visible:-translate-y-5 group-active:scale-90 motion-reduce:transition-none">
                    <img
                      src={`/inicio/3d-${type.id}.webp`}
                      alt=""
                      width="560"
                      height="560"
                      loading="lazy"
                      style={{ '--fase': `${index * -1.3}s` }}
                      className="flota absolute -left-[26%] top-0 h-auto w-[152%] max-w-none"
                    />
                  </span>
                  <span
                    style={{ backgroundColor: type.theme.primary, fontFamily: getIdentidad(type.id).font }}
                    className="al-bajar-nombre absolute inset-x-1 bottom-2 mx-auto h-8 max-w-[10.5rem] overflow-hidden rounded-full text-[0.8rem] text-white lg:bottom-4 lg:h-11 lg:text-lg"
                  >
                    <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
                      <span className="grid h-8 place-items-center lg:h-11">{type.name}</span>
                      <span className="grid h-8 place-items-center lg:h-11">Ver tienda</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-cafe-900/10 bg-[#fbf8f4]">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-9 text-[13px] text-cafe-900/70 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <BrandLogo className="self-start" />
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
