import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import LogoLoader from '../components/LogoLoader'
import { readVenueCopy, removeVenueCopy, saveVenueCopy } from '../lib/cartaGuardada'
import { getPublicStorefrontBySlug } from '../services/venueRepository'
import StorefrontPage from './StorefrontPage'

// Con una copia guardada no hace falta esperar tanto a la base de datos.
const WAIT_WITH_COPY = 4000
const WAIT_WITHOUT_COPY = 15000

export default function StorefrontRoute() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading', venue: null, source: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const copy = readVenueCopy(slug)

    function showCopyOrError() {
      if (!active) return
      setState(copy ? { status: 'ok', source: 'copy', ...copy } : { status: 'error', venue: null })
    }

    // Si la respuesta llega después de este plazo, igual reemplaza a la copia o al aviso.
    const timer = setTimeout(showCopyOrError, copy ? WAIT_WITH_COPY : WAIT_WITHOUT_COPY)

    getPublicStorefrontBySlug(slug).then((result) => {
      clearTimeout(timer)
      if (!active) return
      if (result.status === 'error') return showCopyOrError()
      if (result.status === 'not_found') removeVenueCopy(slug)
      else if (result.source !== 'demo') saveVenueCopy(slug, result.venue)
      setState(result)
    })
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [slug, attempt])

  function retry() {
    setState((prev) => (prev.venue ? { ...prev, retrying: true } : { status: 'loading', venue: null }))
    setAttempt((count) => count + 1)
  }

  if (state.status === 'loading') {
    return <LogoLoader label="Preparando la carta..." />
  }

  if (state.status === 'error') {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cafe-700">Brewly</p>
          <h1 className="mt-4 text-3xl font-semibold text-cafe-900">No pudimos cargar esta tienda</h1>
          <p className="mt-3 text-cafe-900/70">
            Hubo un problema al consultar los datos. Intenta nuevamente en unos momentos.
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-6 rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900"
          >
            Reintentar
          </button>
        </div>
      </main>
    )
  }

  if (state.status === 'not_found' || !state.venue) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
        <div className="max-w-md">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cafe-700">Brewly</p>
          <h1 className="mt-4 text-3xl font-semibold text-cafe-900">No encontramos esta tienda</h1>
          <p className="mt-3 text-cafe-900/70">
            Revisa el enlace o pide al negocio que te comparta uno nuevo. Es posible que aún no esté publicada.
          </p>
        </div>
      </main>
    )
  }

  return (
    <>
      {state.source === 'copy' && (
        <div role="status" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-amber-50 px-5 py-3 text-center text-sm text-amber-950">
          <p>
            No pudimos conectarnos. Esta es la carta del{' '}
            {new Date(state.savedAt).toLocaleString('es-PE', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}: confirma los precios con el negocio.
          </p>
          <button
            type="button"
            onClick={retry}
            disabled={state.retrying}
            className="min-h-[44px] rounded-full bg-amber-900 px-5 font-semibold text-white transition hover:bg-amber-950 disabled:opacity-70"
          >
            {state.retrying ? 'Reintentando...' : 'Reintentar'}
          </button>
        </div>
      )}
      <StorefrontPage venue={state.venue} demoBanner={state.source === 'demo'} />
    </>
  )
}
