import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Captcha from '../components/admin/Captcha'
import VenueFields from '../components/admin/VenueFields'
import { useAuth } from '../context/useAuth'
import { captchaKey } from '../lib/captcha'
import { authLinkFailed } from '../lib/supabase'
import { requestPasswordReset, resendConfirmation, signUpWithEmail, updatePassword } from '../services/authService'

const MODES = {
  login: { title: 'Administra tu negocio', action: 'Iniciar sesión' },
  registro: { title: 'Registra tu negocio', action: 'Crear cuenta' },
  olvido: { title: 'Recupera tu contraseña', action: 'Enviar enlace' },
  nueva: { title: 'Elige tu contraseña', action: 'Guardar contraseña' },
}

const INPUT_CLASS =
  'mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-base text-cafe-900 focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'

function getErrorMessage(err) {
  if (err?.code === 'invalid_credentials') return 'Correo o contraseña incorrectos.'
  if (err?.code === 'email_not_confirmed') return 'Confirma tu correo antes de ingresar.'
  if (err?.code === 'user_already_exists') return 'Ese correo ya tiene una cuenta. Inicia sesión.'
  if (err?.code === 'weak_password') return 'Elige una contraseña más larga y difícil de adivinar.'
  if (err?.code === 'same_password') return 'La contraseña nueva debe ser distinta de la anterior.'
  if (err?.code === 'signup_disabled') return 'El registro está cerrado por ahora.'
  if (err?.code === 'captcha_failed') return 'No pudimos comprobar que eres una persona. Intenta nuevamente.'
  if (err?.code === 'over_request_rate_limit' || err?.code === 'over_email_send_rate_limit') {
    return 'Demasiados intentos. Espera unos minutos.'
  }
  return 'No pudimos completar la acción. Revisa tu conexión e intenta nuevamente.'
}

export default function AdminLoginPage() {
  const { signIn, isConfigured, needsPassword, finishPassword } = useAuth()
  const [params, setParams] = useSearchParams()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(
    authLinkFailed ? 'Ese enlace venció o ya se usó. Pide uno nuevo o inicia sesión.' : '',
  )
  const [notice, setNotice] = useState('')
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [attempt, setAttempt] = useState(0)

  const requested = params.get('modo')
  const mode = needsPassword ? 'nueva' : ['registro', 'olvido'].includes(requested) ? requested : 'login'

  useEffect(() => {
    document.title = `${MODES[mode].title} | Brewly`
  }, [mode])

  const captcha = captchaKey && mode !== 'nueva' && <Captcha key={`${mode}-${attempt}`} onToken={setCaptchaToken} />

  function isCaptchaReady() {
    if (!captcha || captchaToken) return true
    setError('Falta la comprobación de seguridad. Espera a que termine e intenta otra vez.')
    return false
  }

  function changeMode(next) {
    setError('')
    setNotice('')
    setUnconfirmedEmail('')
    setParams(next === 'login' ? {} : { modo: next })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!isCaptchaReady()) return
    const { email, password, ...negocio } = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setNotice('')
    setUnconfirmedEmail('')
    setSubmitting(true)
    try {
      if (mode === 'login') await signIn(email, password, captchaToken)
      if (mode === 'registro') {
        const { session } = await signUpWithEmail(email, password, negocio, captchaToken)
        if (!session) {
          // Supabase no dice si el correo ya tenía cuenta, para no revelarlo a extraños; en ese caso no envía nada.
          setNotice('Te enviamos un correo. Ábrelo y confirma tu cuenta para continuar. Si ya tenías una cuenta con ese correo, no te llegará nada: inicia sesión.')
          setUnconfirmedEmail(email)
        }
      }
      if (mode === 'olvido') {
        await requestPasswordReset(email, captchaToken)
        setNotice('Si ese correo tiene una cuenta, recibirás un enlace para crear otra contraseña.')
      }
      if (mode === 'nueva') {
        await updatePassword(password)
        finishPassword()
      }
    } catch (err) {
      setError(getErrorMessage(err))
      if (err?.code === 'email_not_confirmed') setUnconfirmedEmail(email)
    } finally {
      setAttempt((value) => value + 1)
      setSubmitting(false)
    }
  }

  async function handleResend() {
    if (!isCaptchaReady()) return
    setError('')
    setSubmitting(true)
    try {
      await resendConfirmation(unconfirmedEmail, captchaToken)
      setNotice('Listo, enviamos el correo otra vez. Revisa también la carpeta de spam.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setAttempt((value) => value + 1)
      setSubmitting(false)
    }
  }

  const linkButton = (next, label) => (
    <button
      type="button"
      onClick={() => changeMode(next)}
      className="min-h-[44px] text-sm font-medium text-cafe-700 underline underline-offset-4 hover:text-cafe-900"
    >
      {label}
    </button>
  )

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbeadf] px-5 py-12">
      <div className={`w-full ${mode === 'registro' ? 'max-w-2xl' : 'max-w-md'} rounded-3xl bg-white p-6 sm:p-10`}>
        <img src="/logo-brewly-completo.png" alt="Brewly, plataforma multigastronómica" width="501" height="339" className="mx-auto h-auto w-52" />
        <h1 className="mt-7 font-display text-5xl leading-none tracking-tight text-cafe-900">{MODES[mode].title}</h1>

        {!isConfigured ? (
          <p className="mt-5 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
            Supabase aún no está configurado en este entorno. Copia <code>.env.example</code> a <code>.env.local</code> y
            define <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code>.
          </p>
        ) : (
          <>
            {notice ? (
              <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900">{notice}</p>
            ) : (
              <form key={mode} onSubmit={handleSubmit} className="mt-6 space-y-4">
                {mode !== 'nueva' && (
                  <label className="block text-sm font-medium text-cafe-900">
                    Correo electrónico
                    <input name="email" type="email" required autoComplete="email" className={INPUT_CLASS} />
                  </label>
                )}
                {mode !== 'olvido' && (
                  <label className="block text-sm font-medium text-cafe-900">
                    Contraseña
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={mode === 'login' ? undefined : 8}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className={INPUT_CLASS}
                    />
                    {mode !== 'login' && (
                      <span className="mt-1 block font-normal text-cafe-900/65">Mínimo 8 caracteres.</span>
                    )}
                  </label>
                )}
                {mode === 'registro' && <VenueFields />}
                {captcha}
                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">{error}</p>
                )}
                <button type="submit" disabled={submitting} className="cta-primary w-full disabled:opacity-60">
                  {submitting ? 'Un momento...' : MODES[mode].action}
                </button>
              </form>
            )}
            {unconfirmedEmail && (
              <>
                {notice && captcha && <div className="mt-4">{captcha}</div>}
                {notice && error && (
                  <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">{error}</p>
                )}
                <button type="button" disabled={submitting} onClick={handleResend} className="cta-outline mt-4 w-full disabled:opacity-60">
                  Reenviar correo de confirmación
                </button>
              </>
            )}
            {mode !== 'nueva' && (
              <div className="mt-4 flex flex-wrap justify-between gap-x-4">
                {mode === 'login' ? linkButton('registro', 'Crear una cuenta') : linkButton('login', 'Ya tengo cuenta')}
                {mode === 'login' && linkButton('olvido', 'Olvidé mi contraseña')}
              </div>
            )}
          </>
        )}

        <div className="mt-6 border-t border-cafe-900/10 pt-3 text-center">
          <Link to="/" className="inline-flex min-h-[44px] items-center text-sm font-medium text-cafe-700 hover:text-cafe-900">
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}
