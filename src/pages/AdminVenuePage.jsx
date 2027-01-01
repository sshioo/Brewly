import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import LogoLoader from '../components/LogoLoader'
import QrShareCard from '../components/admin/QrShareCard'
import VenueCategoriesTab from '../components/admin/VenueCategoriesTab'
import VenueDesignTab from '../components/admin/VenueDesignTab'
import VenueProductsTab from '../components/admin/VenueProductsTab'
import VenueProfileTab from '../components/admin/VenueProfileTab'
import VenueReviewNotice from '../components/admin/VenueReviewNotice'
import { useAuth } from '../context/useAuth'
import { getErrorText } from '../lib/errores'
import { normalizeTheme } from '../lib/format'
import { useUnsavedWarning } from '../lib/useUnsavedWarning'
import { getAdminVenueBySlug, setVenuePublished } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'

const TABS = [
  { id: 'profile', label: 'Perfil' },
  { id: 'design', label: 'Diseño' },
  { id: 'categories', label: 'Categorías' },
  { id: 'products', label: 'Productos' },
  { id: 'share', label: 'Publicar y QR' },
]

export default function AdminVenuePage() {
  const { slug } = useParams()
  const { user, loading, isConfigured, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  // El id es estable; el objeto user cambia al volver a la pestaña y recargaría la página.
  const userId = user?.id
  const [state, setState] = useState({ status: 'loading', venue: null })
  const [publishBusy, setPublishBusy] = useState(false)
  const [publishStatus, setPublishStatus] = useState({ type: '', message: '' })

  const [profileDirty, setProfileDirty] = useState(false)
  const [designDirty, setDesignDirty] = useState(false)
  useUnsavedWarning(profileDirty || designDirty)

  const loadVenue = useCallback(async () => {
    try {
      const venue = await getAdminVenueBySlug(slug)
      setState(venue ? { status: 'ok', venue } : { status: 'not_found', venue: null })
    } catch (error) {
      // Lo que ya estaba abierto sigue en pantalla: cerrarlo borraría cambios sin guardar de otra pestaña.
      setState((prev) => (prev.venue ? { ...prev, outdated: true } : { status: 'error', venue: null, error }))
    }
  }, [slug])

  useEffect(() => {
    if (!isConfigured || !userId) return undefined
    let active = true
    setState({ status: 'loading', venue: null })
    getAdminVenueBySlug(slug)
      .then((venue) => {
        if (!active) return
        setState(venue ? { status: 'ok', venue } : { status: 'not_found', venue: null })
      })
      .catch((error) => {
        if (active) setState({ status: 'error', venue: null, error })
      })
    return () => {
      active = false
    }
  }, [slug, isConfigured, userId])

  useEffect(() => {
    if (state.venue?.name) {
      document.title = `Editar ${state.venue.name} | Brewly`
    }
  }, [state.venue?.name])

  if (loading) {
    return <LogoLoader label="Verificando sesión..." />
  }

  if (!isConfigured || !user) {
    return <AdminLoginPage />
  }

  if (state.status === 'loading') {
    return <LogoLoader label="Cargando negocio..." />
  }

  if (state.status !== 'ok' || !state.venue) {
    const failed = state.status === 'error'
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-semibold text-cafe-900">
            {failed ? 'No pudimos cargar este negocio' : 'No encontramos este negocio'}
          </h1>
          <p className="mt-2 text-sm text-cafe-900/65">
            {failed
              ? `${getErrorText(state.error, 'Hubo un problema al consultar los datos.')} Tu negocio no se borró.`
              : 'Verifica el enlace o entra con la cuenta que lo administra.'}
          </p>
          {failed && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 mr-2 min-h-[44px] rounded-full bg-cafe-900 px-5 text-sm font-semibold text-white hover:bg-cafe-700"
            >
              Reintentar
            </button>
          )}
          <Link
            to="/admin"
            className="mt-5 inline-flex rounded-full bg-cafe-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cafe-700"
          >
            Volver a mis negocios
          </Link>
        </div>
      </main>
    )
  }

  const venue = state.venue
  const isOwner = venue.role === 'owner'
  const activeCategoriesCount = venue.categories.filter((cat) => cat.isActive).length
  const availableProductsCount = venue.products.filter((prod) => prod.isAvailable).length

  const checklist = [
    { label: 'Nombre del negocio configurado', ok: Boolean(venue.name.trim()) },
    { label: 'Descripción breve completada', ok: Boolean(venue.description.trim()) },
    { label: 'Al menos 1 categoría visible', ok: activeCategoriesCount > 0 },
    { label: 'Al menos 1 producto disponible', ok: availableProductsCount > 0 },
  ]

  async function togglePublish() {
    setPublishBusy(true)
    setPublishStatus({ type: '', message: '' })
    try {
      await setVenuePublished(venue.id, !venue.isPublished)
      setPublishStatus({
        type: 'success',
        message: venue.isPublished
          ? 'La tienda pasó a borrador.'
          : 'Tienda publicada. Ya es visible en su enlace público.',
      })
      await loadVenue()
    } catch (err) {
      setPublishStatus({
        type: 'error',
        message: getErrorText(err, 'No se pudo cambiar el estado de publicación.'),
      })
    } finally {
      setPublishBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      {/* Como en la página de inicio, la barra toma el color del negocio. En celular todo cabe en dos filas. */}
      <header style={{ backgroundColor: normalizeTheme(venue.theme).background }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-3 px-5 py-3 sm:px-8 sm:py-4 lg:gap-y-5">
          <Link to="/" className="hidden min-h-[44px] items-center lg:inline-flex">
            <BrandLogo />
          </Link>
          <Link
            to="/admin"
            className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-[15px] font-medium transition hover:bg-cafe-900/5 max-sm:border max-sm:border-cafe-900/20 sm:px-4 lg:ml-4"
          >
            <span aria-hidden="true">←</span>
            <span className="max-sm:sr-only">Mis negocios</span>
          </Link>

          <div className="min-w-0 flex-1 lg:order-2">
            <div className="sm:flex sm:items-center sm:gap-3">
              <h1 className="truncate text-lg font-semibold leading-tight sm:font-display sm:text-4xl sm:pb-1 sm:font-normal sm:tracking-tight lg:text-5xl">{venue.name}</h1>
              <span
                className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  venue.isPublished
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {venue.isPublished ? 'Publicada' : 'Borrador'}
              </span>
            </div>
            <p className="hidden truncate text-sm text-cafe-900/75 lg:block">
              /c/{venue.slug} · {isOwner ? 'Propietario' : 'Editor'}
            </p>
          </div>

          {/* En celular se cierra sesión desde Mis negocios. */}
          <button
            type="button"
            data-leaves
            onClick={signOut}
            className="hidden min-h-[44px] shrink-0 rounded-full px-4 text-[15px] font-medium transition hover:bg-cafe-900/5 sm:block lg:ml-auto"
          >
            Salir
          </button>
          <Link to={`/admin/${venue.slug}/preview`} className="cta-primary shrink-0 max-sm:!px-4">
            Vista previa
          </Link>
          <span aria-hidden="true" className="hidden basis-full lg:order-1 lg:block" />

          <nav className="-mx-5 flex basis-[calc(100%+2.5rem)] gap-1 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:basis-full sm:px-0 lg:order-3 lg:basis-auto" aria-label="Secciones de edición">
            {TABS.map((tab) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={selected ? 'page' : undefined}
                  onClick={(event) => {
                    setActiveTab(tab.id)
                    event.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' })
                  }}
                  className={`min-h-[44px] shrink-0 rounded-full px-3 text-[15px] font-medium transition sm:px-4 ${
                    selected ? 'bg-cafe-900 text-white' : 'hover:bg-cafe-900/5'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="entra mx-auto max-w-6xl px-5 py-5 sm:px-8 sm:py-8">
        {state.outdated && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-100 p-4 text-sm text-amber-950">
            <p>Tu cambio se guardó, pero sin conexión esta pantalla sigue mostrando los datos anteriores.</p>
            <button type="button" onClick={loadVenue} className="min-h-[44px] rounded-full bg-amber-900 px-5 font-semibold text-white hover:bg-amber-950">
              Actualizar
            </button>
          </div>
        )}
        <VenueReviewNotice venue={venue} />
        {/* Perfil y Diseño siguen montados al cambiar de pestaña para no perder lo que no se guardó. */}
        <div hidden={activeTab !== 'profile'}>
          <VenueProfileTab key={venue.id} venue={venue} onSaved={loadVenue} onDirtyChange={setProfileDirty} />
        </div>
        <div hidden={activeTab !== 'design'}>
          <VenueDesignTab key={venue.id} venue={venue} onSaved={loadVenue} onDirtyChange={setDesignDirty} />
        </div>
        {activeTab === 'categories' && (
          <VenueCategoriesTab venue={venue} onSaved={loadVenue} />
        )}
        {activeTab === 'products' && (
          <VenueProductsTab venue={venue} onSaved={loadVenue} />
        )}
        {activeTab === 'share' && (
          <div className="space-y-6">
            <section className="rounded-3xl bg-white p-5 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-3 font-display text-4xl leading-none tracking-tight">
                    <span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 rounded-full ${venue.isPublished ? 'bg-emerald-600' : 'bg-amber-500'}`} />
                    {venue.isPublished ? 'Tu tienda está publicada' : 'Tu tienda es un borrador'}
                  </h2>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-cafe-900/80">
                    {venue.isPublished
                      ? 'Cualquier persona con el enlace o el QR puede verla.'
                      : 'Solo tú y tu equipo pueden verla. Revisa esta lista y publícala cuando te guste.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/${venue.slug}/preview`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-cafe-900/20 px-5 text-sm font-medium hover:bg-cafe-50"
                  >
                    Vista previa
                  </Link>
                  {venue.isPublished && (
                    <Link
                      to={`/c/${venue.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-cafe-900/20 px-5 text-sm font-medium hover:bg-cafe-50"
                    >
                      Ver tienda
                    </Link>
                  )}
                </div>
              </div>

              {!venue.isPublished && <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {checklist.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl bg-cafe-50 px-4 py-3 text-base"
                  >
                    <span className={item.ok ? 'text-emerald-700' : 'text-amber-700'}>
                      {item.ok ? '✓' : '○'}
                    </span>
                    <span className={item.ok ? 'text-cafe-900' : 'text-cafe-900/70'}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>}

              {publishStatus.message && (
                <p
                  role={publishStatus.type === 'error' ? 'alert' : 'status'}
                  className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${
                    publishStatus.type === 'error'
                      ? 'bg-red-50 text-red-800'
                      : 'bg-emerald-50 text-emerald-900'
                  }`}
                >
                  {publishStatus.message}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!isOwner || publishBusy}
                  onClick={togglePublish}
                  className={`min-h-[48px] rounded-full px-7 text-base font-semibold transition disabled:opacity-50 ${
                    venue.isPublished
                      ? 'border border-cafe-900/25 text-cafe-900 hover:bg-cafe-50'
                      : 'bg-emerald-700 text-white hover:bg-emerald-800'
                  }`}
                >
                  {publishBusy
                    ? 'Actualizando...'
                    : venue.isPublished
                      ? 'Pasar a borrador'
                      : 'Publicar tienda'}
                </button>
                {!isOwner && (
                  <span className="text-sm text-cafe-900/75">
                    Solo el propietario del negocio puede publicar o despublicar la tienda.
                  </span>
                )}
              </div>
            </section>

            <QrShareCard venue={venue} />
          </div>
        )}
      </main>
    </div>
  )
}
