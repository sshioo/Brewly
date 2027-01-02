import { useEffect, useRef, useState } from 'react'
import { formatPriceCents } from '../../lib/format'
import { getOrderMessage } from '../../lib/pedido'
import QuantityControl from './QuantityControl'

const FIELD = 'mt-1 w-full rounded-xl border border-cafe-900/25 bg-white px-3.5 py-2.5 text-base text-cafe-900 focus:border-cafe-900 focus:outline-none focus:ring-2 focus:ring-cafe-900/15'

// Sin whatsappUrl es una plantilla de muestra: se arma el pedido, pero no hay a quién enviarlo.
export default function OrderPanel({ venue, font, lines, whatsappUrl, openStatus, onChange, onClear }) {
  const dialogRef = useRef(null)
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const formatPrice = (cents) => formatPriceCents(cents, venue.locale, venue.currency)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = formatPrice(lines.reduce((sum, line) => sum + line.totalCents, 0))
  const close = () => dialogRef.current?.close()

  useEffect(() => {
    if (count === 0) dialogRef.current?.close()
  }, [count])

  const message = getOrderMessage({ venueName: venue.name, lines, name, note, formatPrice })

  return (
    <>
      {count > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            className="pointer-events-auto mx-auto flex min-h-[56px] w-full max-w-md items-center gap-3 rounded-full border-2 border-white px-5 text-base font-semibold shadow-xl transition active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe-900"
            style={{ backgroundColor: 'var(--venue-primary)', color: 'var(--venue-on-primary)' }}
          >
            <span className="grid h-7 min-w-7 place-items-center rounded-full bg-white px-2 text-sm tabular-nums text-cafe-900">
              {count}
            </span>
            Ver mi pedido
            <span className="ml-auto tabular-nums">{total}</span>
          </button>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="pedido-titulo"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white text-cafe-900 backdrop:bg-black/55 sm:m-auto sm:max-w-md sm:rounded-3xl"
      >
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-5">
            <h2 id="pedido-titulo" className="text-3xl leading-none" style={{ fontFamily: font, color: 'var(--venue-ink)' }}>
              Tu pedido
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar pedido"
              className="grid h-11 w-11 place-items-center rounded-full text-2xl leading-none hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cafe-900"
            >
              ×
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <ul className="divide-y divide-cafe-900/10">
              {lines.map(({ product, quantity, totalCents }) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium leading-snug">{product.name}</p>
                    <p className="text-sm tabular-nums text-cafe-900/70">{formatPrice(totalCents)}</p>
                  </div>
                  <QuantityControl product={product} quantity={quantity} onChange={onChange} className="shrink-0" />
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t border-cafe-900/10 py-5">
              <label className="block text-sm font-medium">
                Tu nombre
                <input type="text" autoComplete="name" maxLength={60} value={name} onChange={(event) => setName(event.target.value)} className={FIELD} />
              </label>
              <label className="block text-sm font-medium">
                Nota para el negocio (opcional)
                <textarea
                  rows={2}
                  maxLength={300}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ej. Lo recojo a las 7, sin cebolla."
                  className={FIELD}
                />
              </label>
              <button type="button" onClick={onClear} className="min-h-[44px] text-sm font-medium text-red-700 underline underline-offset-4">
                Vaciar pedido
              </button>
            </div>
          </div>

          <div className="border-t border-cafe-900/10 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            <p className="flex items-baseline justify-between text-lg font-semibold">
              Total <span className="text-2xl tabular-nums">{total}</span>
            </p>
            {openStatus && !openStatus.isOpen && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950">
                {openStatus.label}. Puedes enviarlo, pero quizá te respondan cuando abran.
              </p>
            )}
            {whatsappUrl ? (
              <a
                href={`${whatsappUrl}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex min-h-[52px] items-center justify-center rounded-full bg-[#128040] px-6 text-base font-semibold text-white transition hover:bg-[#0e6834] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128040]"
              >
                Enviar por WhatsApp
              </a>
            ) : (
              <div className="mt-3">
                <p className="text-sm font-medium">Así le llega al negocio por WhatsApp:</p>
                <p className="mt-2 max-h-48 overflow-y-auto whitespace-pre-line break-words rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-4 py-3 text-sm leading-snug">
                  {message.replaceAll('*', '')}
                </p>
              </div>
            )}
            <p className="mt-3 text-center text-xs text-cafe-900/70">
              {whatsappUrl ? 'El negocio confirma tu pedido y el pago por WhatsApp.' : 'Es una tienda de muestra: el pedido no se envía.'}
            </p>
          </div>
        </div>
      </dialog>
    </>
  )
}
