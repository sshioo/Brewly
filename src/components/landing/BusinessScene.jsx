import { useEffect, useRef, useState } from 'react'
import HeroScene from '../store/HeroScene'

// Animación 3D del rubro elegido. El dibujo queda mientras carga y en equipos que no pueden mostrar 3D.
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
      .then(({ createEscena }) => {
        if (!active) return
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        escenaRef.current = createEscena(canvasRef.current, { still, onLost: () => setFailed(true) })
        escenaRef.current.show(businessRef.current)
        setReady(true)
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
        <HeroScene key={business.id} rubro={business.id} accent={business.theme.accent} className="scene-in absolute inset-[12%] h-[76%] w-[76%]" />
      )}
      {!failed && (
        <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing ${ready ? '' : 'opacity-0'}`} />
      )}
    </div>
  )
}
