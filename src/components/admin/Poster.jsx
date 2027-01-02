import { Fragment } from 'react'
import { getIdentidad } from '../../data/identidades'
import { getReadableColors, getWhatsappLink, normalizeTheme } from '../../lib/format'
import HeroScene from '../store/HeroScene'

// Todo se mide en cqw (ancho del cartel): el mismo diseño sirve en pantalla, en A4 y en tarjeta de mesa.
export default function Poster({ venue, qrUrl, publicUrl }) {
  const theme = normalizeTheme(venue.theme)
  const { font } = getIdentidad(theme.rubro)
  const colors = getReadableColors(theme.primary)
  const canOrder = Boolean(getWhatsappLink(venue.phone))
  const longestWord = Math.max(...venue.name.split(/\s+/).map((word) => word.length))
  const nameSize = Math.min(venue.name.length > 26 ? 9 : 13, 130 / longestWord)

  return (
    <div className="w-full [container-type:inline-size]">
      <div
        className="flex aspect-[210/297] w-full flex-col overflow-hidden text-cafe-900 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]"
        style={{ backgroundColor: theme.background }}
      >
        <div
          className="relative isolate h-[60%] shrink-0 overflow-hidden px-[8cqw] pt-[8cqw]"
          style={{ backgroundColor: theme.primary, color: venue.heroUrl ? '#ffffff' : colors.onColor }}
        >
          {venue.heroUrl ? (
            <>
              <img src={venue.heroUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/75 to-black/15" />
            </>
          ) : (
            <HeroScene
              rubro={theme.rubro ?? 'otro'}
              accent={theme.accent}
              className="absolute -bottom-[20cqw] left-1/2 -z-10 w-[65cqw] -translate-x-1/2"
            />
          )}
          <div className="flex items-start justify-between gap-[4cqw]">
            <p className="line-clamp-3 text-balance pb-[2cqw] leading-[1.02]" style={{ fontFamily: font, fontSize: `${nameSize}cqw` }}>
              {venue.name}
            </p>
            {venue.logoUrl && (
              <img src={venue.logoUrl} alt="" className="h-[15cqw] w-[15cqw] shrink-0 rounded-full border-[0.6cqw] border-white object-cover" />
            )}
          </div>
        </div>

        <div className="flex flex-1 items-center gap-[6cqw] px-[8cqw]">
          <div className="grid h-[42cqw] w-[42cqw] shrink-0 place-items-center rounded-[4cqw] bg-white p-[2cqw]">
            {qrUrl && <img src={qrUrl} alt={`Código QR de ${venue.name}`} className="h-full w-full" />}
          </div>
          <div className="min-w-0">
            <p className="text-[9cqw] leading-none" style={{ fontFamily: font, color: colors.onWhite }}>
              {canOrder ? 'Escanea y pide' : 'Mira la carta'}
            </p>
            <p className="mt-[3cqw] text-[3.5cqw] leading-snug">
              {canOrder
                ? 'Mira la carta, elige y envía tu pedido por WhatsApp.'
                : 'Escanea el código: precios, horario y cómo llegar.'}
            </p>
            <p className="mt-[3cqw] [overflow-wrap:anywhere] text-[2.4cqw] leading-snug">{publicUrl.replace(/^https?:\/\//, '').split('/').map((part, index) => <Fragment key={index}>{index > 0 && <>/<wbr /></>}{part}</Fragment>)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
