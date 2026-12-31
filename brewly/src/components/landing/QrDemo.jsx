import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QrDemo() {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : ''

  useEffect(() => {
    if (!siteUrl) return undefined
    let active = true
    QRCode.toDataURL(siteUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#2b1a12', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => {
      active = false
    }
  }, [siteUrl])

  return (
    <div className="flex items-center gap-5">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-cafe-900/10 bg-white p-1.5">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt="Código QR de Brewly" className="h-full w-full" />
        ) : (
          <span className="text-[10px] text-cafe-900/70">QR</span>
        )}
      </div>
      <div>
        <p className="font-display text-xl italic leading-tight text-cafe-900">Escanea la carta</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-cafe-900/70">En un toque</p>
      </div>
    </div>
  )
}
