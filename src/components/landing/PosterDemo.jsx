import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getPlantilla } from '../../data/plantillas'
import Poster from '../admin/Poster'

const PLANTILLA = getPlantilla('jugueria')

// Es el mismo cartel que imprime cada negocio; su QR abre de verdad la tienda de muestra.
export default function PosterDemo() {
  const [qrUrl, setQrUrl] = useState('')
  const publicUrl = `${window.location.origin}/plantillas/${PLANTILLA.id}`

  useEffect(() => {
    let active = true
    QRCode.toDataURL(publicUrl, { width: 400, margin: 1, color: { dark: '#2b1a12', light: '#ffffff' } })
      .then((url) => active && setQrUrl(url))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [publicUrl])

  return (
    <Poster
      venue={{ name: PLANTILLA.exampleName, phone: '+51 900 000 000', theme: PLANTILLA.theme }}
      qrUrl={qrUrl}
      publicUrl={publicUrl}
    />
  )
}
