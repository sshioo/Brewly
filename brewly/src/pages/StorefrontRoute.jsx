import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getPublicStorefrontBySlug } from '../services/venueRepository'
import StorefrontPage from './StorefrontPage'

export default function StorefrontRoute() {
  const { slug } = useParams()
  const [state, setState] = useState({ status: 'loading', venue: null, source: null })

  const loadStorefront = useCallback(async () => {
    setState({ status: 'loading', venue: null, source: null })
    const result = await getPublicStorefrontBySlug(slug)
    setState(result)
  }, [slug])

  useEffect(() => {
    let active = true
    getPublicStorefrontBySlug(slug).then((result) => {
      if (active) setState(result)
    })
    return () => {
      active = false
    }
  }, [slug])

  if (state.status === 'loading') {
    return (
      <main className="min-h-screen bg-[#fbf8f4] px-6 py-16">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-10 w-48 rounded-full bg-cafe-900/10" />
          <div className="h-[340px] rounded-3xl bg-cafe-900/10" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-64 rounded-2xl bg-cafe-900/10" />
            <div className="h-64 rounded-2xl bg-cafe-900/10" />
            <div className="h-64 rounded-2xl bg-cafe-900/10" />
          </div>
        </div>
      </main>
    )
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
            onClick={loadStorefront}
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

  return <StorefrontPage venue={state.venue} demoBanner={state.source === 'demo'} />
}
