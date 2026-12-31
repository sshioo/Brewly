import { formatPriceCents } from '../lib/format'
import FoodArt from './store/FoodArt'
import QuantityControl from './store/QuantityControl'

const LIST_CLASS = {
  lista: 'mt-4 grid gap-3 md:grid-cols-2 md:gap-4',
  vitrina: 'mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4',
  carta: 'mt-4 grid grid-cols-1 rounded-3xl bg-white px-4 py-3 sm:px-10 sm:py-6 md:grid-cols-2 md:gap-x-14',
}

export default function ProductList({ layout, rubro, font, products, venue, isPreview, cart, onQuantityChange }) {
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
        // Sin foto, el dibujo del producto sobre un tono suave del color de acento.
        const media = (className, artClassName) =>
          image(`${className} object-cover`) || (
            <div
              className={`grid place-items-center ${className}`}
              style={{ backgroundColor: 'color-mix(in srgb, var(--venue-accent) 32%, white)' }}
            >
              <FoodArt product={product} rubro={rubro} className={artClassName} />
            </div>
          )
        // Sin onQuantityChange la tienda no recibe pedidos y la carta es solo de lectura.
        const order = (className) =>
          onQuantityChange && product.isAvailable && (
            <QuantityControl product={product} quantity={cart[product.id]} onChange={onQuantityChange} className={className} />
          )
        const dim = soldOut ? 'opacity-65' : ''

        if (layout === 'carta') {
          return (
            <li key={product.id} className={`flex gap-4 items-center py-4 ${dim}`}>
              {media('h-16 w-16 shrink-0 rounded-2xl sm:h-20 sm:w-20', 'h-12 w-12 sm:h-14 sm:w-14')}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h4 className="min-w-0 hyphens-auto break-words text-xl leading-tight" style={{ fontFamily: font }}>{product.name}</h4>
                  <span aria-hidden="true" className="min-w-2 flex-1 border-b border-dotted border-cafe-900/40" />
                  <p className="shrink-0 font-semibold tabular-nums" style={{ color: 'var(--venue-ink)' }}>{price}</p>
                </div>
                {detail}
                {badge}
                {order('mt-3')}
              </div>
            </li>
          )
        }

        if (layout === 'vitrina') {
          return (
            <li key={product.id} className={`flex flex-col overflow-hidden rounded-3xl bg-white ${dim}`}>
              {media('aspect-square w-full', 'h-3/4 w-3/4')}
              <div className="flex flex-1 flex-col items-start p-4 sm:p-5">
                <h4 className="text-xl leading-tight" style={{ fontFamily: font }}>{product.name}</h4>
                {detail}
                {badge}
                <div className="mt-auto w-full pt-4">
                  <p
                    className={onQuantityChange ? 'text-lg font-semibold tabular-nums' : 'w-fit rounded-full px-3.5 py-1.5 text-base font-semibold tabular-nums'}
                    style={
                      onQuantityChange
                        ? { color: 'var(--venue-ink)' }
                        : { backgroundColor: 'var(--venue-primary)', color: 'var(--venue-on-primary)' }
                    }
                  >
                    {price}
                  </p>
                  {order('mt-3 w-full')}
                </div>
              </div>
            </li>
          )
        }

        return (
          <li key={product.id} className={`flex items-center gap-4 rounded-3xl bg-white p-4 sm:p-5 ${dim}`}>
            <div className="min-w-0 flex-1">
              <h4 className="text-xl leading-tight" style={{ fontFamily: font }}>{product.name}</h4>
              {detail}
              <p className="mt-3 text-lg font-semibold tabular-nums" style={{ color: 'var(--venue-ink)' }}>{price}</p>
              {badge}
              {order('mt-3')}
            </div>
            {media('h-28 w-28 shrink-0 rounded-2xl sm:h-32 sm:w-32', 'h-20 w-20 sm:h-24 sm:w-24')}
          </li>
        )
      })}
    </ul>
  )
}
