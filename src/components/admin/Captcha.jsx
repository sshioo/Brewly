import { useEffect, useRef, useState } from 'react'
import { captchaKey } from '../../lib/captcha'

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let loading = null

function loadTurnstile() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.onload = () => resolve(window.turnstile)
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('Turnstile no cargó.'))
    }
    document.head.append(script)
  })
  return loading
}

// Cada comprobación sirve para un solo envío: para pedir otra, se monta de nuevo con otra key.
export default function Captcha({ onToken }) {
  const box = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let widget = null
    let active = true
    loadTurnstile()
      .then((turnstile) => {
        if (!active) return
        widget = turnstile.render(box.current, {
          sitekey: captchaKey,
          language: 'es',
          theme: 'light',
          size: 'flexible',
          callback: (token) => {
            setFailed(false)
            onToken(token)
          },
          'expired-callback': () => onToken(''),
          'error-callback': () => {
            onToken('')
            setFailed(true)
          },
        })
      })
      .catch(() => active && setFailed(true))
    return () => {
      active = false
      onToken('')
      if (widget) window.turnstile.remove(widget)
    }
  }, [onToken])

  return (
    <div>
      <div className="relative min-h-[65px]">
        {!failed && (
          <p aria-hidden="true" className="absolute inset-0 grid place-items-center rounded-sm bg-cafe-900/5 text-sm text-cafe-900/70">
            Comprobación de seguridad...
          </p>
        )}
        <div ref={box} className="relative" />
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-red-800">
          No pudimos comprobar que eres una persona. Revisa tu conexión o desactiva el bloqueador de anuncios y recarga la página.
        </p>
      )}
    </div>
  )
}
