import { Link } from 'react-router-dom'
import { getIdentidad } from '../../data/identidades'
import { getReadableColors, normalizeTheme } from '../../lib/format'
import HeroScene from '../store/HeroScene'

const BUTTON = 'relative z-10 inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-[15px] font-semibold max-sm:flex-1 max-sm:whitespace-nowrap max-sm:px-3 max-sm:text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

export default function VenueCard({ venue }) {
  const theme = normalizeTheme(venue.theme)
  const { font, fontUrl } = getIdentidad(theme.rubro)
  const textColor = venue.heroUrl ? '#ffffff' : getReadableColors(theme.primary).onColor

  return (
    <article
      className="group relative isolate flex min-h-[28rem] flex-col overflow-hidden rounded-[2rem] p-6 sm:min-h-[23rem] sm:p-9"
      style={{ backgroundColor: theme.primary, color: textColor }}
    >
      {fontUrl && <link rel="stylesheet" href={fontUrl} />}
      {venue.heroUrl ? (
        <>
          <img src={venue.heroUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 to-black/35" />
        </>
      ) : (
        <HeroScene
          rubro={theme.rubro ?? 'otro'}
          accent={theme.accent}
          className="absolute -right-10 bottom-4 -z-10 w-60 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none sm:-bottom-20 sm:-right-28 sm:w-[24rem]"
        />
      )}

      <div className="flex items-center gap-3">
        {venue.logoUrl && (
          <img src={venue.logoUrl} alt="" className="h-11 w-11 rounded-full border-2 border-white object-cover" />
        )}
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-cafe-900">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${venue.isPublished ? 'bg-emerald-600' : 'bg-amber-500'}`} />
          {venue.isPublished ? 'Publicada' : 'Borrador'}
        </span>
      </div>

      <h2 className="mt-5 line-clamp-3 break-words pb-1 text-balance text-[2.4rem] leading-[1] sm:max-w-[64%] sm:text-[2.6rem]" style={{ fontFamily: font }}>
        {venue.name}
      </h2>
      {venue.description && <p className="mt-3 line-clamp-2 text-base leading-snug sm:max-w-[13rem]">{venue.description}</p>}
      {venue.role !== 'owner' && <p className="mt-2 text-sm font-medium">Eres editor</p>}

      <div className="mt-auto flex gap-2 pt-8">
        {/* Toda la tarjeta lleva a editar. */}
        <Link to={`/admin/${venue.slug}`} className={`${BUTTON} !static bg-white text-cafe-900 after:absolute after:inset-0 after:content-[''] hover:bg-cafe-50`}>
          Editar tienda
        </Link>
        {venue.isPublished ? (
          <Link to={`/c/${venue.slug}`} target="_blank" rel="noreferrer" className={`${BUTTON} bg-cafe-900 text-white hover:bg-cafe-700`}>
            Ver tienda
          </Link>
        ) : (
          <Link to={`/admin/${venue.slug}/preview`} className={`${BUTTON} bg-cafe-900 text-white hover:bg-cafe-700`}>
            Vista previa
          </Link>
        )}
      </div>
    </article>
  )
}
