import { useEffect, useRef, useState } from 'react'

// Animación 3D del rubro elegido. Su foto fija queda mientras carga y en equipos que no pueden mostrar 3D.
export default function BusinessScene({ business, className = '' }) {
  const canvasRef = useRef(null)
  const escenaRef = useRef(null)
  const businessRef = useRef(business)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (failed) return undefined
    let active = true
    import('./escena3d/motor')
      .then(async ({ createEscena }) => {
        if (!active) return
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        escenaRef.current = createEscena(canvasRef.current, { still, onLost: () => setFailed(true) })
        // Una pausa entre las dos partes pesadas deja que la página responda.
        await new Promise((resolve) => { setTimeout(resolve, 50) })
        if (!active) return
        await escenaRef.current.show(businessRef.current)
        if (active) setReady(true)
      })
      .catch(() => active && setFailed(true))
    return () => {
      active = false
      escenaRef.current?.destroy()
      escenaRef.current = null
    }
  }, [failed])

  useEffect(() => {
    if (businessRef.current === business) return
    businessRef.current = business
    escenaRef.current?.show(business)
  }, [business])

  const showCanvas = ready && !failed
  return (
    <div role="img" aria-label={`Ilustración animada: ${business.name}`} className={`relative ${className}`}>
      {!showCanvas && (
        <img src={`/inicio/3d-${business.id}.webp`} alt="" width="560" height="560" fetchPriority="high" className="absolute inset-0 h-full w-full" />
      )}
      {!failed && (
        <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ${ready ? '' : 'opacity-0'}`} />
      )}
    </div>
  )
}
