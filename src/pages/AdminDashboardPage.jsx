import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CreateVenueForm from '../components/admin/CreateVenueForm'
import { useAuth } from '../context/useAuth'
import { createVenueFromSignUp, getAdminVenues } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'

export default function AdminDashboardPage() {
  const { user, loading, isConfigured, needsPassword, signOut } = useAuth()
  const userId = user?.id
  const [venues, setVenues] = useState([])
  const [loadingVenues, setLoadingVenues] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Panel de administración | Brewly'
  }, [])

  useEffect(() => {
    if (!isConfigured || !userId) return undefined
    let active = true
    setLoadingVenues(true)
    setError('')
    getAdminVenues()
      .then(async (list) => {
        if (list.length > 0) return list
        // Si los datos del registro no sirven, queda el formulario para corregirlos.
        const created = await createVenueFromSignUp().catch(() => false)
        return created ? getAdminVenues() : list
      })
      .then((list) => {
        if (active) setVenues(list)
      })
      .catch((err) => {
        if (active) setError(err?.message || 'No se pudieron cargar tus negocios.')
      })
      .finally(() => {
        if (active) setLoadingVenues(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, userId])

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] text-sm text-cafe-900/65">
        Verificando sesión...
      </main>
    )
  }

  if (!isConfigured || !user || needsPassword) {
    return <AdminLoginPage />
  }

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="border-b border-cafe-900/10 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cafe-700">Brewly</p>
            <h1 className="text-lg font-semibold leading-tight">Mis negocios</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-cafe-900/60 sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-cafe-900/15 px-4 py-1.5 text-xs font-semibold text-cafe-900 transition hover:bg-cafe-50"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {error && (
          <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {loadingVenues ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-40 animate-pulse rounded-2xl bg-cafe-900/10" />
            <div className="h-40 animate-pulse rounded-2xl bg-cafe-900/10" />
          </div>
        ) : venues.length === 0 ? (
          !error && <CreateVenueForm />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {venues.map((venue) => (
              <article key={venue.id} className="flex flex-col justify-between rounded-2xl border border-cafe-900/10 bg-white p-6 shadow-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        venue.isPublished
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {venue.isPublished ? 'Publicada' : 'Borrador'}
                    </span>
                    <span className="rounded-full bg-cafe-50 px-2.5 py-0.5 text-xs font-medium text-cafe-700">
                      {venue.role === 'owner' ? 'Propietario' : 'Editor'}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-semibold text-cafe-900">{venue.name}</h2>
                  <p className="mt-1 text-xs text-cafe-900/55">/c/{venue.slug}</p>
                  {venue.description && (
                    <p className="mt-2 text-sm text-cafe-900/70">{venue.description}</p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    to={`/admin/${venue.slug}`}
                    className="rounded-full bg-cafe-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cafe-900"
                  >
                    Editar tienda
                  </Link>
                  <Link
                    to={`/admin/${venue.slug}/preview`}
                    className="rounded-full border border-cafe-700/30 px-4 py-2 text-xs font-semibold text-cafe-700 transition hover:bg-cafe-50"
                  >
                    Vista previa
                  </Link>
                  {venue.isPublished && (
                    <Link
                      to={`/c/${venue.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-cafe-900/15 px-4 py-2 text-xs font-medium text-cafe-900/75 transition hover:bg-cafe-50"
                    >
                      Ver pública
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
