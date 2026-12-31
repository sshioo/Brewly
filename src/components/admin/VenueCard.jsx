import { Link } from 'react-router-dom'
import { getIdentidad } from '../../data/identidades'
import { getReadableColors, normalizeTheme } from '../../lib/format'
import HeroScene from '../store/HeroScene'

const SECONDARY = 'inline-flex min-h-[44px] items-center rounded-full border border-cafe-900/20 px-5 text-sm font-medium text-cafe-900 transition hover:bg-cafe-50'

export default function VenueCard({ venue }) {
  const theme = normalizeTheme(venue.theme)
  const { font, fontUrl } = getIdentidad(theme.rubro)
  const textColor = venue.heroUrl ? '#ffffff' : getReadableColors(theme.primary).onColor

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm">
      {fontUrl && <link rel="stylesheet" href={fontUrl} precedence="default" />}
      <div className="relative isolate h-60 overflow-hidden p-6" style={{ backgroundColor: theme.primary, color: textColor }}>
        {venue.heroUrl ? (
          <>
            <img src={venue.heroUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-black/55" />
          </>
        ) : (
          <HeroScene rubro={theme.rubro} accent={theme.accent} className="absolute -bottom-24 -right-14 -z-10 w-72" />
        )}
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-cafe-900">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${venue.isPublished ? 'bg-emerald-600' : 'bg-amber-500'}`} />
          {venue.isPublished ? 'Publicada' : 'Borrador'}
        </span>
        <h2 className="mt-4 line-clamp-3 max-w-[62%] break-words text-3xl leading-[1.05]" style={{ fontFamily: font }}>
          {venue.name}
        </h2>
        {venue.logoUrl && (
          <img src={venue.logoUrl} alt="" className="absolute bottom-6 left-6 h-12 w-12 rounded-full border-2 border-white object-cover" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {venue.description && <p className="line-clamp-2 text-base leading-relaxed text-cafe-900/80">{venue.description}</p>}
        <p className="mt-1 break-all text-sm text-cafe-900/65">
          /c/{venue.slug}
          {venue.role !== 'owner' && ' · Editor'}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <Link
            to={`/admin/${venue.slug}`}
            className="inline-flex min-h-[44px] items-center rounded-full bg-cafe-700 px-5 text-sm font-semibold text-white transition hover:bg-cafe-900"
          >
            Editar tienda
          </Link>
          {venue.isPublished ? (
            <Link to={`/c/${venue.slug}`} target="_blank" rel="noreferrer" className={SECONDARY}>
              Ver tienda
            </Link>
          ) : (
            <Link to={`/admin/${venue.slug}/preview`} className={SECONDARY}>
              Vista previa
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
