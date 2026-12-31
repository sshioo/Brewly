import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DEFAULT_THEME,
  formatPriceCents,
  getOpenStatus,
  getReadableColors,
  getWhatsappLink,
  normalizeInstagramHandle,
  normalizeWebsiteUrl,
  sanitizeHexColor,
} from '../lib/format'

export default function StorefrontPage({ venue, isPreview = false, demoBanner = false, backToAdminUrl = null }) {
  const [selectedCategoryId, setSelectedCategoryId] = useState('all')
  const [copied, setCopied] = useState(false)

  const theme = useMemo(
    () => ({
      primary: sanitizeHexColor(venue.theme?.primary, DEFAULT_THEME.primary),
      accent: sanitizeHexColor(venue.theme?.accent, DEFAULT_THEME.accent),
      background: sanitizeHexColor(venue.theme?.background, DEFAULT_THEME.background),
    }),
    [venue.theme],
  )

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
  const mapsUrl = venue.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name}, ${venue.address}`)}`
    : null

  const hasContactInfo = Boolean(
    venue.address ||
      venue.phone ||
      venue.email ||
      venue.instagram ||
      venue.website ||
      (venue.openHours && venue.openHours.length > 0),
  )

  const instagramUrl = normalizeInstagramHandle(venue.instagram)
  const websiteUrl = normalizeWebsiteUrl(venue.website)

  useEffect(() => {
    document.title = isPreview
      ? `Vista previa: ${venue.name} | Brewly`
      : `${venue.name} | Brewly`
  }, [venue.name, isPreview])

  useEffect(() => {
    setSelectedCategoryId('all')
  }, [venue.id])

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
      {isPreview && (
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
                className="rounded-full bg-amber-900 px-3.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-900"
              >
                Volver al panel
              </Link>
            )}
          </div>
        </div>
      )}

      {!isPreview && demoBanner && (
        <div className="border-b border-cafe-900/10 bg-cafe-50 px-4 py-2 text-center text-xs text-cafe-900/80">
          Vista de demostración local (sin conexión a Supabase). Los datos no están confirmados para publicación.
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
              <span className="block font-semibold leading-tight">{venue.name}</span>
              <span className="block text-xs text-cafe-900/55">Página en Brewly</span>
            </span>
          </a>
          <button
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
          </button>
        </div>
      </header>

      <main id="inicio">
        <section
          className="relative isolate overflow-hidden"
          style={{ backgroundColor: 'var(--venue-primary)', color: venue.heroUrl ? '#ffffff' : 'var(--venue-on-primary)' }}
        >
          {venue.heroUrl ? (
            <>
              <img src={venue.heroUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/50 to-black/20" />
            </>
          ) : (
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full opacity-30 sm:h-[30rem] sm:w-[30rem]"
              style={{ backgroundColor: 'var(--venue-accent)' }}
            />
          )}
          <div className={`mx-auto flex max-w-6xl items-end px-5 pb-10 pt-14 sm:px-8 sm:pb-14 ${venue.heroUrl ? 'min-h-[380px] sm:min-h-[460px]' : 'sm:pt-20'}`}>
            <div className="max-w-2xl">
              {openStatus && (
                <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-cafe-900">
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${openStatus.isOpen ? 'bg-emerald-600' : 'bg-cafe-900/40'}`} />
                  {openStatus.label}
                </p>
              )}
              <h1 className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-7xl">{venue.name}</h1>
              {venue.description && (
                <p className="mt-4 max-w-xl text-base leading-7 sm:text-lg">{venue.description}</p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                {whatsappUrl && (
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-full bg-white px-5 text-sm font-semibold text-cafe-900 transition hover:bg-cafe-50">
                    Escribir por WhatsApp
                  </a>
                )}
                {mapsUrl && (
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-current px-5 text-sm font-semibold transition hover:bg-black/10">
                    Cómo llegar
                  </a>
                )}
                {!whatsappUrl && !mapsUrl && hasContactInfo && (
                  <a href="#info" className="inline-flex min-h-[44px] items-center rounded-full border border-current px-5 text-sm font-semibold transition hover:bg-black/10">
                    Horarios y contacto
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="carta" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-10 sm:px-8 sm:py-14">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">Nuestra carta</h2>

          {categories.length > 1 && (
            <div
              className={`-mx-5 mt-4 px-5 py-3 sm:-mx-8 sm:px-8 ${isPreview ? '' : 'sticky top-0 z-20'}`}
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
            <section key={category.id} aria-labelledby={`cat-${category.id}`} className="mt-8">
              <h3 id={`cat-${category.id}`} className="text-xl font-semibold" style={{ color: 'var(--venue-ink)' }}>
                {category.name}
              </h3>
              {category.description && <p className="mt-1 text-sm text-cafe-900/70">{category.description}</p>}
              <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4">
                {groupProducts.map((product) => (
                  <li
                    key={product.id}
                    className={`flex gap-4 rounded-2xl border border-cafe-900/10 bg-white p-4 ${
                      isPreview && !product.isAvailable ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold">{product.name}</h4>
                      {product.description && (
                        <p className="mt-1 text-sm leading-relaxed text-cafe-900/70">{product.description}</p>
                      )}
                      <p className="mt-2 font-semibold tabular-nums" style={{ color: 'var(--venue-ink)' }}>
                        {formatPriceCents(product.priceCents, venue.locale, venue.currency)}
                      </p>
                      {isPreview && !product.isAvailable && (
                        <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                          No disponible
                        </span>
                      )}
                    </div>
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.imageAlt || product.name}
                        loading="lazy"
                        className="h-28 w-28 shrink-0 rounded-xl object-cover sm:h-32 sm:w-32"
                      />
                    )}
                  </li>
                ))}
              </ul>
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
                  <h2 className="text-2xl font-semibold tracking-tight">Horarios de atención</h2>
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

              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Ubicación y contacto</h2>
                <ul className="mt-4 space-y-3 rounded-2xl border border-cafe-900/10 bg-white p-5 text-sm text-cafe-900/80">
                  {venue.address && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/50">
                        Dirección
                      </span>
                      <span>{venue.address}</span>
                    </li>
                  )}
                  {venue.phone && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/50">
                        Teléfono / WhatsApp
                      </span>
                      <a href={`tel:${venue.phone.replace(/\s+/g, '')}`} className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900">
                        {venue.phone}
                      </a>
                    </li>
                  )}
                  {venue.email && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/50">
                        Correo
                      </span>
                      <a href={`mailto:${venue.email}`} className="underline decoration-cafe-900/30 underline-offset-2 hover:text-cafe-900">
                        {venue.email}
                      </a>
                    </li>
                  )}
                  {instagramUrl && (
                    <li>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/50">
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
                      <span className="block text-xs font-semibold uppercase tracking-wide text-cafe-900/50">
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
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-cafe-900/10 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 text-sm text-cafe-900/65 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>{venue.name}</span>
          <span>Tu carta, siempre al día con Brewly</span>
        </div>
      </footer>
    </div>
  )
}
