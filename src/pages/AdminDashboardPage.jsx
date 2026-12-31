import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CreateVenueForm from '../components/admin/CreateVenueForm'
import VenueCard from '../components/admin/VenueCard'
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
          <Link to="/" className="flex items-center gap-3 text-lg font-semibold">
            <img src="/logo-brewly.png" alt="" className="h-12 w-12" />
            Brewly
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-cafe-900/70 sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-cafe-900/15 min-h-[44px] px-5 text-sm font-medium text-cafe-900 transition hover:bg-cafe-50"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {(loadingVenues || venues.length > 0) && (
          <h1 className="mb-8 font-display text-5xl leading-none tracking-tight">Mis negocios</h1>
        )}
        {error && (
          <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {loadingVenues ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-96 animate-pulse rounded-3xl bg-cafe-900/10" />
            <div className="h-96 animate-pulse rounded-3xl bg-cafe-900/10" />
          </div>
        ) : venues.length === 0 ? (
          !error && <CreateVenueForm />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {venues.map((venue) => <VenueCard key={venue.id} venue={venue} />)}
          </div>
        )}
      </main>
    </div>
  )
}
