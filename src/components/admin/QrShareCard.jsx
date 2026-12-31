import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { getIdentidad } from '../../data/identidades'
import Poster from './Poster'

const SIZES = [
  { id: 'vitrina', name: 'Vitrina', hint: 'Un cartel por hoja A4.', copies: 1 },
  { id: 'mesa', name: 'Mesas', hint: 'Cuatro por hoja A4, para recortar.', copies: 4 },
]

const BUTTON = 'inline-flex min-h-[44px] items-center rounded-full border border-cafe-900/20 px-5 text-sm font-medium text-cafe-900 transition hover:bg-cafe-50'

export default function QrShareCard({ venue }) {
  const { slug } = venue
  const [size, setSize] = useState(SIZES[0])
  const { fontUrl } = getIdentidad(venue.theme?.rubro)
  // El QR apunta a la dirección donde está abierto Brewly: desde una PC de pruebas no abriría en otro celular.
  const isLocal = /^(localhost|127\.|\[::1\])/.test(window.location.hostname)
  const publicUrl = `${window.location.origin}/c/${slug}`
  const [pngUrl, setPngUrl] = useState('')
  const [svgMarkup, setSvgMarkup] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      QRCode.toDataURL(publicUrl, { width: 512, margin: 2, color: { dark: '#2b1a12', light: '#ffffff' } }),
      QRCode.toString(publicUrl, { type: 'svg', margin: 2, color: { dark: '#2b1a12', light: '#ffffff' } }),
    ])
      .then(([dataUrl, svg]) => {
        if (active) {
          setPngUrl(dataUrl)
          setSvgMarkup(svg)
          setError('')
        }
      })
      .catch(() => {
        if (active) setError('No se pudo generar el código QR.')
      })

    return () => {
      active = false
    }
  }, [publicUrl])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  function downloadSvg() {
    if (!svgMarkup) return
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = `qr-${slug}.svg`
    link.click()
    URL.revokeObjectURL(objectUrl)
  }

  const poster = (
    <Poster
      venue={venue}
      publicUrl={publicUrl}
      qrUrl={svgMarkup && `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`}
    />
  )

  return (
    <section className="grid gap-8 rounded-3xl bg-white p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:items-start">
      {fontUrl && <link rel="stylesheet" href={fontUrl} precedence="default" />}
      <div className="min-w-0 md:order-2">
        <div className="overflow-hidden rounded-xl shadow-xl ring-1 ring-cafe-900/10">{poster}</div>
      </div>

      <div className="min-w-0">
        <h2 className="font-display text-4xl leading-none tracking-tight">Tu cartel con QR</h2>
        <p className="mt-3 text-base leading-relaxed text-cafe-900/80">
          Ponlo en la mesa, la vitrina o el mostrador. Usa los colores, la letra y las fotos de tu tienda.
        </p>

        {isLocal && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <strong>Todavía no lo imprimas.</strong> Brewly está abierto en esta computadora y el QR no funcionará en otros celulares hasta publicar la web.
          </p>
        )}
        {!venue.isPublished && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
            Tu tienda está en borrador. Publícala antes de poner el cartel; si no, el QR no mostrará tu carta.
          </p>
        )}

        <fieldset className="mt-6 grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">¿Dónde lo pondrás?</legend>
          {SIZES.map((item) => (
            <label key={item.id} className="cursor-pointer rounded-xl border border-cafe-900/15 p-4 has-[:checked]:border-cafe-700 has-[:checked]:bg-cafe-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cafe-700">
              <input type="radio" name="poster-size" checked={size.id === item.id} onChange={() => setSize(item)} className="sr-only" />
              <span className="block font-semibold">{item.name}</span>
              <span className="block text-sm text-cafe-900/75">{item.hint}</span>
            </label>
          ))}
        </fieldset>

        <button
          type="button"
          disabled={!svgMarkup}
          onClick={() => window.print()}
          className="mt-5 min-h-[48px] rounded-full bg-cafe-700 px-7 text-base font-semibold text-white transition hover:bg-cafe-900 disabled:opacity-50"
        >
          Imprimir cartel
        </button>
        <p className="mt-2 text-sm text-cafe-900/75">Para guardarlo, elige "Guardar como PDF" en la ventana de impresión.</p>
        {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}

        <div className="mt-8 border-t border-cafe-900/10 pt-6">
          <h3 className="font-semibold">Tu enlace</h3>
          <p className="mt-1 break-all text-base text-cafe-900/80">{publicUrl}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copyLink} className={BUTTON}>
              {copied ? 'Copiado' : 'Copiar enlace'}
            </button>
            {pngUrl && (
              <a href={pngUrl} download={`qr-${slug}.png`} className={BUTTON}>
                Solo el QR (PNG)
              </a>
            )}
            {svgMarkup && (
              <button type="button" onClick={downloadSvg} className={BUTTON}>
                Para imprenta (SVG)
              </button>
            )}
          </div>
        </div>
      </div>

      {createPortal(
        <div className="hoja-cartel" data-copias={size.copies} aria-hidden="true">
          {Array.from({ length: size.copies }, (_, index) => <div key={index}>{poster}</div>)}
        </div>,
        document.body,
      )}
    </section>
  )
}
