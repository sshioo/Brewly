import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QrShareCard from '../components/admin/QrShareCard'
import VenueCategoriesTab from '../components/admin/VenueCategoriesTab'
import VenueDesignTab from '../components/admin/VenueDesignTab'
import VenueProductsTab from '../components/admin/VenueProductsTab'
import VenueProfileTab from '../components/admin/VenueProfileTab'
import VenueReviewNotice from '../components/admin/VenueReviewNotice'
import { useAuth } from '../context/useAuth'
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

  const loadVenue = useCallback(async () => {
    try {
      const venue = await getAdminVenueBySlug(slug)
      setState(venue ? { status: 'ok', venue } : { status: 'not_found', venue: null })
    } catch {
      setState({ status: 'error', venue: null })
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
      .catch(() => {
        if (active) setState({ status: 'error', venue: null })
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
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] text-sm text-cafe-900/65">
        Verificando sesión...
      </main>
    )
  }

  if (!isConfigured || !user) {
    return <AdminLoginPage />
  }

  if (state.status === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] text-sm text-cafe-900/65">
        Cargando negocio...
      </main>
    )
  }

  if (state.status !== 'ok' || !state.venue) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-semibold text-cafe-900">No encontramos este local</h1>
          <p className="mt-2 text-sm text-cafe-900/65">
            Verifica el enlace o asegúrate de tener membresía en este negocio.
          </p>
          <Link
            to="/admin"
            className="mt-5 inline-flex rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cafe-900"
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
        message: err?.message || 'No se pudo cambiar el estado de publicación.',
      })
    } finally {
      setPublishBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="border-b border-cafe-900/10 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin"
              className="rounded-full border border-cafe-900/15 px-3 py-1 text-xs font-medium text-cafe-900/75 hover:bg-cafe-50"
            >
              ← Mis locales
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold leading-tight">{venue.name}</h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    venue.isPublished
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {venue.isPublished ? 'Publicada' : 'Borrador'}
                </span>
              </div>
              <p className="text-xs text-cafe-900/55">
                /c/{venue.slug} · {isOwner ? 'Propietario' : 'Editor'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/admin/${venue.slug}/preview`}
              className="rounded-full border border-cafe-700/30 px-4 py-1.5 text-xs font-semibold text-cafe-700 transition hover:bg-cafe-50"
            >
              Vista previa
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-cafe-900/15 px-4 py-1.5 text-xs font-medium text-cafe-900/75 hover:bg-cafe-50"
            >
              Salir
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-5 sm:px-8" aria-label="Secciones de edición">
          {TABS.map((tab) => {
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={selected ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
                  selected
                    ? 'border-cafe-700 text-cafe-900'
                    : 'border-transparent text-cafe-900/60 hover:text-cafe-900'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        {!venue.isPublished && <VenueReviewNotice venueId={venue.id} />}
        {activeTab === 'profile' && (
          <VenueProfileTab key={venue.id} venue={venue} onSaved={loadVenue} />
        )}
        {/* Sigue montada al cambiar de pestaña para no perder un diseño sin guardar. */}
        <div hidden={activeTab !== 'design'}>
          <VenueDesignTab key={venue.id} venue={venue} onSaved={loadVenue} />
        </div>
        {activeTab === 'categories' && (
          <VenueCategoriesTab venue={venue} onSaved={loadVenue} />
        )}
        {activeTab === 'products' && (
          <VenueProductsTab venue={venue} onSaved={loadVenue} />
        )}
        {activeTab === 'share' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-cafe-900/10 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-cafe-900">Estado de publicación</h2>
                  <p className="mt-1 text-sm text-cafe-900/65">
                    {venue.isPublished
                      ? 'Tu tienda está activa y accesible para cualquier persona con el enlace o QR.'
                      : 'Tu tienda está en borrador. Solo los miembros autorizados pueden ver la vista previa.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/${venue.slug}/preview`}
                    className="rounded-full border border-cafe-700/30 px-4 py-2 text-sm font-semibold text-cafe-700 hover:bg-cafe-50"
                  >
                    Abrir vista previa
                  </Link>
                  {venue.isPublished && (
                    <Link
                      to={`/c/${venue.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-cafe-900/20 px-4 py-2 text-sm font-medium text-cafe-900 hover:bg-cafe-50"
                    >
                      Ver tienda pública
                    </Link>
                  )}
                </div>
              </div>

              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {checklist.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 rounded-xl bg-cafe-50/60 px-3.5 py-2.5 text-sm"
                  >
                    <span className={item.ok ? 'text-emerald-700' : 'text-amber-700'}>
                      {item.ok ? '✓' : '○'}
                    </span>
                    <span className={item.ok ? 'text-cafe-900' : 'text-cafe-900/70'}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>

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
                  className={`rounded-full px-6 py-2.5 text-sm font-semibold text-white transition disabled:opacity-50 ${
                    venue.isPublished
                      ? 'bg-cafe-900 hover:bg-black'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {publishBusy
                    ? 'Actualizando...'
                    : venue.isPublished
                      ? 'Pasar a borrador'
                      : 'Publicar tienda'}
                </button>
                {!isOwner && (
                  <span className="text-xs text-cafe-900/60">
                    Solo el propietario del local puede publicar o despublicar la tienda.
                  </span>
                )}
              </div>
            </section>

            <QrShareCard slug={venue.slug} name={venue.name} />
          </div>
        )}
      </main>
    </div>
  )
}
