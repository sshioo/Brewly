import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LogoLoader from '../components/LogoLoader'
import { useAuth } from '../context/useAuth'
import { getErrorText } from '../lib/errores'
import { getMapsUrl, getWhatsappLink } from '../lib/format'
import { listVenueReviews, reviewVenue } from '../services/venueRepository'
import AdminLoginPage from './AdminLoginPage'

const LINK_CLASS = 'font-medium text-cafe-700 underline underline-offset-4 hover:text-cafe-900'

function getStatus(review) {
  if (review.approved_at) return 'aprobados'
  return review.rejection_reason ? 'rechazados' : 'pendientes'
}

function ReviewCard({ review, onDone }) {
  const [rejecting, setRejecting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const status = getStatus(review)
  const whatsapp = getWhatsappLink(review.phone)

  async function decide(approve, reason) {
    setBusy(true)
    setError('')
    try {
      await reviewVenue(review.venue_id, approve, reason)
      await onDone()
    } catch (err) {
      setError(getErrorText(err, 'No se pudo guardar. Intenta nuevamente.'))
    } finally {
      setBusy(false)
    }
  }

  const rows = [
    ['Responsable', review.owner_name],
    ['RUC', (
      <>
        <span className="select-all">{review.ruc}</span>{' '}
        <a href="https://e-consultaruc.sunat.gob.pe/" target="_blank" rel="noreferrer" className={LINK_CLASS}>Consultar en SUNAT</a>
      </>
    )],
    ['Ubicación', (
      <a href={getMapsUrl(review.name, review.address)} target="_blank" rel="noreferrer" className={LINK_CLASS}>{review.address}</a>
    )],
    ['WhatsApp', whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer" className={LINK_CLASS}>{review.phone}</a> : review.phone],
    ['Correo', review.email],
    ['Instagram', review.instagram || 'No puso'],
    ['Otra web', review.website || 'No puso'],
    ['Registro', new Date(review.created_at).toLocaleDateString('es-PE', { dateStyle: 'long' })],
  ]

  return (
    <article className="rounded-2xl border border-cafe-900/10 bg-white p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{review.name}</h2>
      {review.description && <p className="mt-1 text-sm text-cafe-900/70">{review.description}</p>}
      <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-cafe-900/65">{label}</dt>
            <dd className="break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {status === 'pendientes' && review.previous_identity && (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
          <strong>Ya estaba aprobado y cambió sus datos.</strong> Antes: {review.previous_identity}.
          {review.is_published && ' Su tienda sigue visible.'}
        </p>
      )}
      {review.rejection_reason && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900">Motivo del rechazo: {review.rejection_reason}</p>
      )}
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}

      {rejecting ? (
        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault()
            decide(false, new FormData(event.currentTarget).get('reason'))
          }}
        >
          <label className="block text-sm font-medium">
            Motivo del rechazo (lo verá el dueño)
            <textarea name="reason" required minLength={3} maxLength={300} rows={3} autoFocus className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-base" />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className="inline-flex min-h-[44px] items-center rounded-full bg-red-800 px-6 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-60">
              {review.is_published ? 'Rechazar y ocultar tienda' : 'Confirmar rechazo'}
            </button>
            <button type="button" disabled={busy} onClick={() => setRejecting(false)} className="cta-outline">Cancelar</button>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          {status !== 'aprobados' && (
            <button type="button" disabled={busy} onClick={() => decide(true)} className="cta-primary disabled:opacity-60">
              {busy ? 'Guardando...' : 'Aprobar'}
            </button>
          )}
          {status !== 'rechazados' && (
            <button type="button" disabled={busy} onClick={() => setRejecting(true)} className="cta-outline">Rechazar</button>
          )}
          {review.is_published && (
            <Link to={`/c/${review.slug}`} target="_blank" className="cta-outline">Ver tienda</Link>
          )}
        </div>
      )}
    </article>
  )
}

export default function ReviewPage() {
  const { user, loading, isConfigured, needsPassword, signOut } = useAuth()
  const userId = user?.id
  const [reviews, setReviews] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('pendientes')

  const load = useCallback(async () => {
    try {
      setReviews(await listVenueReviews())
      setError('')
    } catch (err) {
      setReviews(null)
      setError(err?.code === '42501' ? 'Tu cuenta no tiene acceso a esta página.' : 'No se pudieron cargar los negocios. Recarga la página.')
    }
  }, [])

  useEffect(() => {
    if (user && !needsPassword) document.title = 'Revisar negocios | Brewly'
  }, [user, needsPassword])

  useEffect(() => {
    if (isConfigured && userId) load()
  }, [isConfigured, userId, load])

  if (loading) {
    return <LogoLoader label="Verificando sesión..." />
  }
  if (!isConfigured || !user || needsPassword) return <AdminLoginPage />

  const visible = reviews?.filter((review) => getStatus(review) === tab)

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="border-b border-cafe-900/10 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <h1 className="text-lg font-semibold">Revisar negocios</h1>
          <button type="button" onClick={signOut} className="cta-outline">Cerrar sesión</button>
        </div>
      </header>
      <main className="entra mx-auto max-w-4xl px-5 py-8 sm:px-8">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-800">{error}</p>}
        {!error && !reviews && <LogoLoader inline label="Cargando negocios..." />}
        {reviews && (
          <>
            <div role="group" aria-label="Filtrar negocios" className="flex flex-wrap gap-2">
              {['pendientes', 'aprobados', 'rechazados'].map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                  className={`min-h-[44px] rounded-full px-4 text-sm font-medium capitalize ${tab === id ? 'bg-cafe-900 text-white' : 'bg-white hover:bg-cafe-50'}`}
                >
                  {id} ({reviews.filter((review) => getStatus(review) === id).length})
                </button>
              ))}
            </div>
            <div className="mt-6 space-y-4">
              {visible.map((review) => <ReviewCard key={review.venue_id} review={review} onDone={load} />)}
              {visible.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-cafe-900/70">No hay negocios {tab}.</p>}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
