import { MAX_POR_PRODUCTO } from '../../lib/pedido'

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

export default function QuantityControl({ product, quantity, onChange, className = '' }) {
  if (!quantity) {
    return (
      <button
        type="button"
        aria-label={`Agregar ${product.name} al pedido`}
        onClick={() => onChange(product.id, 1)}
        className={`min-h-[44px] rounded-full px-5 text-sm font-semibold transition hover:opacity-90 active:translate-y-px ${FOCUS} ${className}`}
        style={{ backgroundColor: 'var(--venue-primary)', color: 'var(--venue-on-primary)' }}
      >
        Agregar
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-label={`Cantidad de ${product.name}`}
      className={`inline-flex min-h-[44px] items-center justify-between rounded-full border bg-white ${className}`}
      style={{ borderColor: 'var(--venue-ink)', color: 'var(--venue-ink)' }}
    >
      <button
        type="button"
        aria-label={`Quitar uno de ${product.name}`}
        onClick={() => onChange(product.id, quantity - 1)}
        className={`h-11 w-10 rounded-full text-xl leading-none hover:bg-black/5 ${FOCUS}`}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-5 text-center font-semibold tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label={`Agregar uno más de ${product.name}`}
        disabled={quantity >= MAX_POR_PRODUCTO}
        onClick={() => onChange(product.id, quantity + 1)}
        className={`h-11 w-10 rounded-full text-xl leading-none hover:bg-black/5 disabled:opacity-40 ${FOCUS}`}
      >
        +
      </button>
    </div>
  )
}
