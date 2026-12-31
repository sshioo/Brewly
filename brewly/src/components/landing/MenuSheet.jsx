import { formatPriceCents } from '../../lib/format'
import BusinessArt from './BusinessArt'

export default function MenuSheet({ business }) {
  const { theme } = business
  return (
    <div
      role="group"
      aria-label={`Ejemplo de página para ${business.name.toLowerCase()}`}
      className="w-full overflow-hidden rounded-[1.75rem] bg-white shadow-[0_40px_80px_-40px_rgba(43,26,18,0.45)]"
    >
      <div
        className="flex items-center justify-between gap-4 px-6 py-6 text-white transition-colors duration-500 sm:px-8"
        style={{ backgroundColor: theme.primary }}
      >
        <div>
          <p className="font-display text-3xl leading-none sm:text-4xl">{business.exampleName}</p>
          <p className="mt-2.5 text-sm text-white/85">{business.tagline}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden="true" />
            Abierto ahora, cierra 20:00
          </p>
        </div>
        <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full sm:h-28 sm:w-28" style={{ backgroundColor: theme.background }}>
          <BusinessArt type={business.id} primary={theme.primary} accent={theme.accent} className="h-14 w-14 sm:h-16 sm:w-16" />
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-6 px-6 py-7 sm:grid-cols-2 sm:px-8">
        {business.sections.map((section) => (
          <div key={section.title}>
            <p className="text-sm font-semibold" style={{ color: theme.primary }}>{section.title}</p>
            <ul className="mt-2 divide-y divide-cafe-900/10">
              {section.items.map(([name, priceCents, soldOut]) => (
                <li key={name} className="py-2.5 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={soldOut ? 'text-cafe-900/60 line-through' : 'font-medium'}>{name}</span>
                    <span className="shrink-0 tabular-nums text-cafe-900/75">{formatPriceCents(priceCents)}</span>
                  </div>
                  {soldOut && <span className="text-xs text-cafe-900/70">Agotado hoy</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
