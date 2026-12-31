import { useEffect, useState } from 'react'
import { getPendingReview } from '../../services/venueRepository'

export default function VenueReviewNotice({ venueId }) {
  const [review, setReview] = useState(null)

  useEffect(() => {
    let active = true
    // Si falla la consulta no se avisa aquí: la base igual impide publicar y explica por qué.
    getPendingReview(venueId).then((value) => active && setReview(value)).catch(() => {})
    return () => {
      active = false
    }
  }, [venueId])

  if (!review) return null
  if (review.reason) {
    return (
      <p role="status" className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
        <strong>No pudimos aprobar tu negocio.</strong> Motivo: {review.reason}
      </p>
    )
  }
  return (
    <p role="status" className="mb-6 rounded-2xl bg-amber-100 p-4 text-sm text-amber-950">
      <strong>Estamos verificando tu negocio.</strong> Mientras tanto puedes preparar tu carta; podrás publicarla cuando
      terminemos.
    </p>
  )
}
