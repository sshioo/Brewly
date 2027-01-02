import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import LogoLoader from '../components/LogoLoader'
import CreateVenueForm from '../components/admin/CreateVenueForm'
import VenueCard from '../components/admin/VenueCard'
import { useAuth } from '../context/useAuth'
import { getErrorText } from '../lib/errores'
import { createVenueFromSignUp, getAdminVenues } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'

export default function AdminDashboardPage() {
  const { user, loading, isConfigured, needsPassword, signOut } = useAuth()
  const userId = user?.id
  const [venues, setVenues] = useState([])
  const [loadingVenues, setLoadingVenues] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Sin sesión, el título lo pone la pantalla de ingreso.
    if (userId && !needsPassword) document.title = 'Panel de administración | Brewly'
  }, [userId, needsPassword])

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
        if (active) setError(getErrorText(err, 'No se pudieron cargar tus negocios.'))
      })
      .finally(() => {
        if (active) setLoadingVenues(false)
      })

    return () => {
      active = false
    }
  }, [isConfigured, userId])

  if (loading) {
    return <LogoLoader label="Verificando sesión..." />
  }

  if (!isConfigured || !user || needsPassword) {
    return <AdminLoginPage />
  }

  const publishedCount = venues.filter((venue) => venue.isPublished).length

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="sticky top-0 z-40 bg-[#fbeadf]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-3 sm:px-8 sm:py-4">
          <Link to="/" className="inline-flex min-h-[44px] items-center">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-64 truncate text-[15px] text-cafe-900/75 sm:inline">{user.user_metadata?.full_name}</span>
            <button
              type="button"
              onClick={signOut}
              className="min-h-[44px] rounded-full px-4 text-[15px] font-medium transition hover:bg-cafe-900/5"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Franja de color como la portada de la página de inicio; el contenido se monta sobre ella. */}
      <div className="bg-[#fbeadf] pb-28 pt-8 sm:pb-36 sm:pt-12">
        {(loadingVenues || venues.length > 0) && (
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 sm:px-8">
            <h1 className="font-display text-[3.1rem] leading-[0.98] tracking-tight sm:text-7xl">
              Mis <span className="italic text-[#9c341b]">negocios</span>
            </h1>
            {venues.length > 1 && (
              <p className="text-base text-cafe-900/80 sm:pb-2">
                {venues.length} negocios, {publishedCount} {publishedCount === 1 ? 'publicado' : 'publicados'}
              </p>
            )}
          </div>
        )}
      </div>

      <main className="entra mx-auto -mt-20 max-w-6xl px-5 pb-16 sm:-mt-24 sm:px-8">
        {error && (
          <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </p>
        )}

        {loadingVenues ? (
          <LogoLoader inline label="Cargando tus negocios..." />
        ) : venues.length === 0 ? (
          !error && <CreateVenueForm />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2 lg:[&>:last-child:nth-child(odd)]:col-span-2">
            {venues.map((venue) => <VenueCard key={venue.id} venue={venue} />)}
          </div>
        )}
      </main>
    </div>
  )
}
