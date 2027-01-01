import { useEffect, useState } from 'react'
import { getPendingReview } from '../../services/venueRepository'

export default function VenueReviewNotice({ venue }) {
  const { id, name, phone, instagram, website, isPublished } = venue
  const [review, setReview] = useState(null)

  useEffect(() => {
    let active = true
    // Si falla la consulta no se avisa aquí: la base igual impide publicar y explica por qué.
    getPendingReview(id).then((value) => active && setReview(value)).catch(() => {})
    return () => {
      active = false
    }
    // Cambiar cualquiera de estos datos puede reabrir la revisión.
  }, [id, name, phone, instagram, website, isPublished])

  if (!review) return null
  if (review.reason) {
    return (
      <p role="status" className="mb-6 rounded-2xl bg-red-50 p-4 text-sm text-red-900">
        <strong>No pudimos aprobar tu negocio.</strong> Motivo: {review.reason}
      </p>
    )
  }
  if (isPublished) {
    return (
      <p role="status" className="mb-6 rounded-2xl bg-amber-100 p-4 text-sm text-amber-950">
        <strong>Estamos revisando tus datos nuevos.</strong> Cambiaste el nombre, el WhatsApp, el Instagram o la web.
        Tu tienda sigue visible mientras tanto.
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
