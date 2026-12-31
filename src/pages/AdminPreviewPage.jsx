import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import LogoLoader from '../components/LogoLoader'
import { useAuth } from '../context/useAuth'
import { getErrorText } from '../lib/errores'
import { getAdminVenueBySlug } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'
import StorefrontPage from './StorefrontPage'

export default function AdminPreviewPage() {
  const { slug } = useParams()
  const live = useSearchParams()[0].has('vivo')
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
      .catch((error) => {
        if (active) setState({ status: 'error', venue: null, error })
      })

    return () => {
      active = false
    }
  }, [slug, isConfigured, userId])

  // Dentro de la pestaña Diseño recibe los cambios antes de guardarlos.
  const ready = state.status === 'ok'
  useEffect(() => {
    if (!live || !ready) return undefined
    function handleMessage(event) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return
      if (event.data?.type === 'brewly:draft') setState({ status: 'ok', venue: event.data.venue })
    }
    window.addEventListener('message', handleMessage)
    window.parent.postMessage({ type: 'brewly:ready' }, window.location.origin)
    return () => window.removeEventListener('message', handleMessage)
  }, [live, ready])

  if (loading) {
    return <LogoLoader label="Verificando sesión..." />
  }

  if (!isConfigured || !user) {
    return <AdminLoginPage />
  }

  if (state.status === 'loading') {
    return <LogoLoader label="Cargando vista previa..." />
  }

  if (state.status !== 'ok' || !state.venue) {
    const failed = state.status === 'error'
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-cafe-900">
            {failed ? 'No pudimos cargar la vista previa' : 'Sin acceso a esta vista previa'}
          </h1>
          <p className="mt-2 text-sm text-cafe-900/65">
            {failed
              ? `${getErrorText(state.error, 'Hubo un problema al consultar los datos.')} Tu negocio no se borró.`
              : 'No encontramos el negocio o tu cuenta no tiene permisos para administrarlo.'}
          </p>
          {failed && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 mr-2 min-h-[44px] rounded-full bg-cafe-700 px-5 text-sm font-semibold text-white hover:bg-cafe-900"
            >
              Reintentar
            </button>
          )}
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
      showPreviewBar={!live}
      backToAdminUrl={`/admin/${state.venue.slug}`}
    />
  )
}
