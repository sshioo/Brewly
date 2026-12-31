import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMyVenue } from '../../services/venueRepository'
import VenueFields from './VenueFields'

function getErrorMessage(err) {
  if (err?.hint === 'already_owner') return 'Tu cuenta ya tiene un negocio. Recarga la página para verlo.'
  if (err?.code === '22023') return 'Revisa los datos del negocio: alguno falta o es demasiado largo.'
  return 'No pudimos crear tu negocio. Revisa tu conexión e intenta nuevamente.'
}

export default function CreateVenueForm() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      const slug = await createMyVenue(values)
      navigate(`/admin/${slug}`)
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl rounded-3xl border border-cafe-900/10 bg-white p-6 sm:p-8">
      <h2 className="font-display text-4xl tracking-tight">Cuéntanos de tu negocio</h2>
      <p className="mt-2 text-cafe-900/70">
        Armamos tu página con una carta de muestra. Nadie la ve hasta que tú la publiques.
      </p>

      <div className="mt-7">
        <VenueFields />
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">{error}</p>
      )}
      <button type="submit" disabled={submitting} className="cta-primary mt-7 w-full disabled:opacity-60">
        {submitting ? 'Creando tu página...' : 'Crear mi página'}
      </button>
    </form>
  )
}
