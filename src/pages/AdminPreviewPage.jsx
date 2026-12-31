import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getAdminVenueBySlug } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'
import StorefrontPage from './StorefrontPage'

export default function AdminPreviewPage() {
  const { slug } = useParams()
  const { user, loading, isConfigured } = useAuth()
  // El id es estable; el objeto user cambia al volver a la pestaña y recargaría la página.
  const userId = user?.id
  const [state, setState] = useState({ status: 'loading', venue: null })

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
        Cargando vista previa...
      </main>
    )
  }

  if (state.status !== 'ok' || !state.venue) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-cafe-900">Sin acceso a esta vista previa</h1>
          <p className="mt-2 text-sm text-cafe-900/65">
            No encontramos el local o tu cuenta no tiene permisos para administrarlo.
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

  return (
    <StorefrontPage
      venue={state.venue}
      isPreview
      backToAdminUrl={`/admin/${state.venue.slug}`}
    />
  )
}
