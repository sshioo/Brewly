import { formatPriceCents } from '../lib/format'

const LIST_CLASS = {
  lista: 'mt-4 grid gap-3 md:grid-cols-2 md:gap-4',
  vitrina: 'mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3',
  carta: 'mt-3 grid md:grid-cols-2 md:gap-x-14',
}

export default function ProductList({ layout, products, venue, isPreview }) {
  return (
    <ul className={LIST_CLASS[layout]}>
      {products.map((product) => {
        const price = formatPriceCents(product.priceCents, venue.locale, venue.currency)
        const soldOut = isPreview && !product.isAvailable
        const badge = soldOut && (
          <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
            No disponible
          </span>
        )
        const detail = product.description && (
          <p className="mt-1 text-sm leading-relaxed text-cafe-900/70">{product.description}</p>
        )
        const image = (className) =>
          product.imageUrl && (
            <img src={product.imageUrl} alt={product.imageAlt || product.name} loading="lazy" className={className} />
          )
        const dim = soldOut ? 'opacity-65' : ''

        if (layout === 'carta') {
          return (
            <li key={product.id} className={`flex gap-4 border-b border-cafe-900/10 py-4 ${dim}`}>
              {image('h-16 w-16 shrink-0 rounded-lg object-cover')}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h4 className="min-w-0 font-display text-xl leading-tight">{product.name}</h4>
                  <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-cafe-900/40" />
                  <p className="shrink-0 font-semibold tabular-nums" style={{ color: 'var(--venue-ink)' }}>{price}</p>
                </div>
                {detail}
                {badge}
              </div>
            </li>
          )
        }

        if (layout === 'vitrina') {
          return (
            <li key={product.id} className={`flex flex-col overflow-hidden rounded-3xl bg-white ${dim}`}>
              {image('aspect-square w-full object-cover')}
              <div className="flex flex-1 flex-col items-start p-4 sm:p-5">
                <h4 className="text-lg font-semibold leading-tight">{product.name}</h4>
                {detail}
                {badge}
                <div className="mt-auto pt-4">
                  <p
                    className="rounded-full px-3 py-1 text-sm font-semibold tabular-nums"
                    style={{ backgroundColor: 'var(--venue-primary)', color: 'var(--venue-on-primary)' }}
                  >
                    {price}
                  </p>
                </div>
              </div>
            </li>
          )
        }

        return (
          <li key={product.id} className={`flex gap-4 rounded-2xl border border-cafe-900/10 bg-white p-4 ${dim}`}>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold">{product.name}</h4>
              {detail}
              <p className="mt-2 font-semibold tabular-nums" style={{ color: 'var(--venue-ink)' }}>{price}</p>
              {badge}
            </div>
            {image('h-28 w-28 shrink-0 rounded-xl object-cover sm:h-32 sm:w-32')}
          </li>
        )
      })}
    </ul>
  )
}
