import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductList from '../components/ProductList'
import HeroEdge from '../components/store/HeroEdge'
import HeroScene from '../components/store/HeroScene'
import OrderPanel from '../components/store/OrderPanel'
import { getIdentidad } from '../data/identidades'
import {
  getMapsUrl,
  getOpenStatus,
  getReadableColors,
  getWhatsappLink,
  normalizeInstagramHandle,
  normalizeTheme,
  normalizeWebsiteUrl,
} from '../lib/format'
import { getOrderLines, setQuantity } from '../lib/pedido'

function readCart(key) {
  try {
    return JSON.parse(window.sessionStorage.getItem(key)) ?? {}
  } catch {
    return {}
  }
}

export default function StorefrontPage({ venue, isPreview = false, showPreviewBar = isPreview, backToAdminUrl = null, shareable = true }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState('all')
  const [copied, setCopied] = useState(false)
  const cartKey = `brewly:pedido:${venue.id}`
  const [cart, setCart] = useState(() => readCart(cartKey))

  const theme = useMemo(() => normalizeTheme(venue.theme), [venue.theme])
  const identity = getIdentidad(theme.rubro)
  const hasScene = Boolean(theme.rubro) && !venue.heroUrl

  const categories = useMemo(() => {
    const list = venue.categories ?? []
    return isPreview ? list : list.filter((category) => category.isActive)
  }, [venue.categories, isPreview])

  const products = useMemo(() => {
    const list = venue.products ?? []
    if (isPreview) return list
    const activeIds = new Set(categories.map((category) => category.id))
    return list.filter((product) => product.isAvailable && activeIds.has(product.categoryId))
  }, [venue.products, categories, isPreview])

  const menuGroups = useMemo(
    () =>
      categories
        .filter((category) => selectedCategoryId === 'all' || category.id === selectedCategoryId)
        .map((category) => ({
          category,
          products: products.filter((product) => product.categoryId === category.id),
        }))
        .filter((group) => group.products.length > 0),
    [categories, products, selectedCategoryId],
  )

  const colors = getReadableColors(theme.primary)
  const openStatus = getOpenStatus(venue.openHours, venue.timezone)
  const whatsappUrl = getWhatsappLink(venue.phone)
  const mapsUrl = getMapsUrl(venue.name, venue.address)
  // Las plantillas de muestra (shareable = false) dejan armar el pedido sin enviarlo.
  const canOrder = Boolean(whatsappUrl || !shareable)
  const orderLines = canOrder ? getOrderLines(cart, products) : []

  const hasContactDetails = Boolean(
    venue.address || venue.phone || venue.email || venue.instagram || venue.website,
  )
  const hasContactInfo = hasContactDetails || venue.openHours?.length > 0

  const instagramUrl = normalizeInstagramHandle(venue.instagram)
  const websiteUrl = normalizeWebsiteUrl(venue.website)

  useEffect(() => {
    document.title = isPreview
      ? `Vista previa: ${venue.name} | Brewly`
      : `${venue.name} | Brewly`
  }, [venue.name, isPreview])

  // Al volver de WhatsApp el navegador puede recargar la página; el pedido debe seguir ahí.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(cartKey, JSON.stringify(cart))
    } catch {
      // Sin almacenamiento, el pedido vive mientras la página esté abierta.
    }
  }, [cartKey, cart])

  useEffect(() => {
    setSelectedCategoryId('all')
  }, [venue.id])

  function changeQuantity(productId, quantity) {
    setCart((prev) => setQuantity(prev, productId, quantity))
  }

  async function shareStoreLink() {
    const publicUrl = `${window.location.origin}/c/${venue.slug}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: venue.name,
          text: venue.description || `Conoce la carta de ${venue.name}`,
          url: publicUrl,
        })
        return
      }
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      try {
        await navigator.clipboard.writeText(publicUrl)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2200)
      } catch {
        setCopied(false)
      }
    }
  }

  return (
    <div
      className="min-h-screen text-cafe-900"
      style={{
        '--venue-primary': theme.primary,
        '--venue-on-primary': colors.onColor,
        '--venue-ink': colors.onWhite,
        '--venue-accent': theme.accent,
        '--venue-bg': theme.background,
        backgroundColor: 'var(--venue-bg)',
      }}
    >
      {identity.fontUrl && <link rel="stylesheet" href={identity.fontUrl} />}
      {showPreviewBar && (
        <div className="sticky top-0 z-30 border-b border-amber-300/60 bg-amber-50 px-4 py-2.5 text-sm text-amber-950">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-semibold">
                Vista previa privada
              </span>
              <span>
                {venue.isPublished
                  ? 'La tienda está publicada. Aquí también ves productos agotados y categorías ocultas.'
                  : 'Esta tienda es un borrador y aún no es visible para clientes.'}
              </span>
            </div>
            {backToAdminUrl && (
              <Link
                to={backToAdminUrl}
                className="inline-flex min-h-[44px] items-center rounded-full bg-amber-900 px-5 text-sm font-semibold text-white transition hover:bg-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900"
              >
                Volver al panel
              </Link>
            )}
          </div>
        </div>
      )}

      <header className="border-b border-cafe-900/10 bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label={`${venue.name}, inicio`}>
            {venue.logoUrl ? (
              <img
                src={venue.logoUrl}
                alt={`Logo de ${venue.name}`}
                className="h-10 w-10 rounded-full border border-cafe-900/10 object-cover"
              />
            ) : (
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold"
                style={{ backgroundColor: 'var(--venue-primary)', color: 'var(--venue-on-primary)' }}
              >
                {venue.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span>
              <span className="block text-lg leading-tight" style={{ fontFamily: identity.font }}>{venue.name}</span>
              <span className="block text-xs text-cafe-900/75">Página en Brewly</span>
            </span>
          </a>
          {shareable && <button
            type="button"
            onClick={shareStoreLink}
            className="min-h-[44px] shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              borderColor: 'var(--venue-primary)',
              color: 'var(--venue-ink)',
              outlineColor: 'var(--venue-primary)',
            }}
          >
            {copied ? 'Enlace copiado' : 'Compartir'}
          </button>}
        </div>
      </header>

      <main id="inicio">
        <section
          className="relative isolate"
          style={{ backgroundColor: 'var(--venue-primary)', color: venue.heroUrl ? '#ffffff' : 'var(--venue-on-primary)' }}
        >
          {venue.heroUrl && (
            <>
              <img src={venue.heroUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/50 to-black/20" />
            </>
          )}
          <div className="overflow-hidden">
            <div className={`mx-auto grid max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12 ${hasScene ? 'md:min-h-[540px] md:grid-cols-[1.05fr_1fr] md:gap-8' : 'min-h-[340px] pb-16 sm:min-h-[500px] sm:pb-28'}`}>
              <div className={`relative z-10 min-w-0 ${hasScene ? 'self-center md:pb-28 md:pt-4' : 'max-w-3xl self-end'}`}>
                {openStatus && (
                  <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-cafe-900">
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-600' : 'bg-cafe-900/40'}`} />
                    {openStatus.label}
                  </p>
                )}
                <h1 className="mt-4 text-balance sm:mt-5 break-words text-[clamp(2.5rem,13vw,3.25rem)] leading-[0.98] sm:text-7xl lg:text-[5.25rem]" style={{ fontFamily: identity.font }}>
                  {venue.name}
                </h1>
                {venue.description && (
                  <p className="mt-3 max-w-md text-lg sm:mt-5 leading-relaxed sm:text-xl">{venue.description}</p>
                )}
                <div className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
                  <a href="#carta" className="inline-flex min-h-[48px] items-center rounded-full bg-white px-6 text-base max-sm:flex-auto max-sm:justify-center max-sm:px-3 max-sm:text-sm font-semibold text-cafe-900 transition hover:bg-cafe-50">
                    Ver la carta
                  </a>
                  {whatsappUrl && (
                    <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center rounded-full border border-current px-6 text-base max-sm:flex-auto max-sm:justify-center max-sm:px-3 max-sm:text-sm font-semibold transition hover:bg-black/10">
                      WhatsApp
                    </a>
                  )}
                  {mapsUrl && (
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[48px] items-center rounded-full border border-current px-6 text-base max-sm:flex-auto max-sm:justify-center max-sm:px-3 max-sm:text-sm font-semibold transition hover:bg-black/10">
                      Cómo llegar
                    </a>
                  )}
                </div>
              </div>
              {hasScene && (
                <div className="relative mt-5 h-40 sm:h-64 md:mt-0 md:h-auto">
                  <HeroScene rubro={theme.rubro} accent={theme.accent} className={`scene-in absolute left-1/2 top-0 max-w-none -translate-x-1/2 md:left-0 md:top-1/2 md:translate-x-0 ${identity.edge === 'goteo' ? 'w-40 sm:w-64 md:w-[31rem] md:-translate-y-1/2' : 'w-[17rem] sm:w-[26rem] md:w-[38rem] md:-translate-y-[47%]'}`} />
                </div>
              )}
            </div>
          </div>
          <HeroEdge edge={identity.edge} color={venue.heroUrl ? 'transparent' : theme.primary} background={theme.background} />
        </section>

        <section id="carta" className={`mx-auto max-w-6xl scroll-mt-6 px-5 pb-16 sm:px-8 sm:pb-20 ${identity.edge === 'goteo' && !venue.heroUrl ? 'pt-20 sm:pt-36' : 'pt-8 sm:pt-20'}`}>
          <h2 className="text-[2.5rem] leading-none sm:text-6xl" style={{ fontFamily: identity.font, color: 'var(--venue-ink)' }}>Nuestra carta</h2>

          {categories.length > 1 && (
            <div
              className={`-mx-5 mt-2 px-5 py-2 sm:-mx-8 sm:mt-4 sm:py-3 sm:px-8 ${isPreview ? '' : 'sticky top-0 z-20'}`}
              style={{ backgroundColor: 'var(--venue-bg)' }}
            >
              <div role="group" aria-label="Filtrar productos por categoría" className="flex gap-2 overflow-x-auto p-1">
                {[{ id: 'all', name: 'Todo', isActive: true }, ...categories].map((category) => {
                  const isSelected = selectedCategoryId === category.id
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        isSelected
                          ? 'border-transparent'
                          : 'border-cafe-900/15 bg-white text-cafe-900/75 hover:border-cafe-900/35'
                      }`}
                      style={{
                        outlineColor: 'var(--venue-ink)',
                        ...(isSelected && {
                          backgroundColor: 'var(--venue-primary)',
                          color: 'var(--venue-on-primary)',
                        }),
                      }}
                    >
                      {category.name}
                      {isPreview && !category.isActive && <span className="ml-1.5 text-xs">(oculta)</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {menuGroups.map(({ category, products: groupProducts }) => (
            <section key={category.id} aria-labelledby={`cat-${category.id}`} className="mt-5 sm:mt-12">
              <h3 id={`cat-${category.id}`} className="text-3xl leading-tight sm:text-4xl" style={{ fontFamily: identity.font, color: 'var(--venue-ink)' }}>
                {category.name}
              </h3>
              {category.description && <p className="mt-1 text-base text-cafe-900/75">{category.description}</p>}
              <ProductList layout={theme.layout} rubro={theme.rubro} font={identity.font} products={groupProducts} venue={venue} isPreview={isPreview} cart={cart} onQuantityChange={canOrder ? changeQuantity : undefined} />
            </section>
          ))}
          {menuGroups.length === 0 && (
            <p className="mt-8 rounded-xl border border-cafe-900/10 bg-white p-6 text-center text-cafe-900/70">
              Todavía no hay productos disponibles aquí.
            </p>
          )}
        </section>

        {hasContactInfo && (
          <section id="info" className="border-t border-cafe-900/10 bg-white/80">
            <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2">
              {venue.openHours && venue.openHours.length > 0 && (
                <div>
                  <h2 className="text-3xl" style={{ fontFamily: identity.font, color: 'var(--venue-ink)' }}>Horarios de atención</h2>
                  <dl className="mt-4 divide-y divide-cafe-900/10 rounded-2xl border border-cafe-900/10 bg-white">
                    {venue.openHours.map((entry) => (
                      <div key={entry.day} className={`flex items-center justify-between px-4 py-3 text-sm ${entry.day === openStatus?.today ? 'bg-cafe-900/5 font-semibold' : ''}`}>
                        <dt className="font-medium text-cafe-900">{entry.day}</dt>
                        <dd className={entry.closed ? 'text-cafe-900/65' : 'text-cafe-900/80'}>
                          {entry.closed ? 'Cerrado' : `${entry.open} – ${entry.close}`}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {hasContactDetails && <div>
                <h2 className="text-3xl" style={{ fontFamily: identity.font, color: 'var(--venue-ink)' }}>Ubicación y contacto</h2>
                <ul className="mt-4 space-y-3 rounded-2xl border border-cafe-900/10 bg-white p-5 text-sm text-cafe-900/80">
                  {venue.address && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/75">
                        Dirección
                      </span>
                      <span>{venue.address}</span>
                    </li>
                  )}
                  {venue.phone && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/75">
                        Teléfono / WhatsApp
                      </span>
                      <a href={`tel:${venue.phone.replace(/\s+/g, '')}`} className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900">
                        {venue.phone}
                      </a>
                    </li>
                  )}
                  {venue.email && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/75">
                        Correo
                      </span>
                      <a href={`mailto:${venue.email}`} className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900">
                        {venue.email}
                      </a>
                    </li>
                  )}
                  {instagramUrl && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/75">
                        Instagram
                      </span>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900"
                      >
                        {venue.instagram}
                      </a>
                    </li>
                  )}
                  {websiteUrl && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/75">
                        Sitio web
                      </span>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900"
                      >
                        {venue.website}
                      </a>
                    </li>
                  )}
                </ul>
              </div>}
            </div>
          </section>
        )}
      </main>

      <footer className={`border-t border-cafe-900/10 bg-white ${orderLines.length ? 'pb-24' : ''}`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-sm text-cafe-900/65 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>{venue.name}</span>
          <span>Tu carta, siempre al día con Brewly</span>
          <nav aria-label="Información legal" className="flex gap-x-5">
            <Link to="/privacidad" target="_blank" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-cafe-900">Privacidad</Link>
            <Link to="/terminos" target="_blank" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-cafe-900">Términos</Link>
          </nav>
        </div>
      </footer>

      {canOrder && (
        <OrderPanel
          venue={venue}
          font={identity.font}
          lines={orderLines}
          whatsappUrl={whatsappUrl}
          openStatus={openStatus}
          onChange={changeQuantity}
          onClear={() => setCart({})}
        />
      )}
    </div>
  )
}
