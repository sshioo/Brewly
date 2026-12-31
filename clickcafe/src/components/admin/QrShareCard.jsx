import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QrShareCard({ slug, name }) {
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

  return (
    <div className="rounded-2xl border border-cafe-900/10 bg-white p-6">
      <h3 className="text-lg font-semibold text-cafe-900">Enlace estable y código QR</h3>
      <p className="mt-1 text-sm text-cafe-900/65">
        Comparte este enlace por WhatsApp o imprime el QR para mesas y mostrador.
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          readOnly
          value={publicUrl}
          aria-label="Enlace público de la tienda"
          className="flex-1 rounded-xl border border-cafe-900/15 bg-cafe-50/50 px-3.5 py-2.5 text-sm text-cafe-900"
        />
        <button
          type="button"
          onClick={copyLink}
          className="rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900"
        >
          {copied ? 'Copiado' : 'Copiar enlace'}
        </button>
      </div>

      <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <div className="grid h-44 w-44 shrink-0 place-items-center overflow-hidden rounded-2xl border border-cafe-900/10 bg-white p-2">
          {pngUrl ? (
            <img src={pngUrl} alt={`Código QR de ${name}`} className="h-full w-full object-contain" />
          ) : (
            <span className="text-xs text-cafe-900/50">Generando QR...</span>
          )}
        </div>
        <div className="space-y-3">
          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {pngUrl && (
              <a
                href={pngUrl}
                download={`qr-${slug}.png`}
                className="rounded-full border border-cafe-700/30 px-4 py-2 text-sm font-medium text-cafe-700 transition hover:bg-cafe-50"
              >
                Descargar PNG
              </a>
            )}
            {svgMarkup && (
              <button
                type="button"
                onClick={downloadSvg}
                className="rounded-full border border-cafe-700/30 px-4 py-2 text-sm font-medium text-cafe-700 transition hover:bg-cafe-50"
              >
                Descargar SVG
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-cafe-900/60">
            El SVG es ideal para imprenta porque no pierde nitidez en cualquier tamaño.
          </p>
        </div>
      </div>
    </div>
  )
}
