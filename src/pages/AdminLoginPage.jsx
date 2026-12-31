import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function getLoginErrorMessage(err) {
  if (err?.code === 'invalid_credentials') return 'Correo o contraseña incorrectos.'
  if (err?.code === 'email_not_confirmed') return 'Confirma tu correo antes de ingresar.'
  if (err?.code === 'over_request_rate_limit') return 'Demasiados intentos. Espera unos minutos.'
  return 'No pudimos iniciar sesión. Revisa tu conexión e intenta nuevamente.'
}

export default function AdminLoginPage() {
  const { signIn, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(getLoginErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-cafe-900/10 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cafe-700">Brewly Admin</p>
        <h1 className="mt-2 text-2xl font-semibold text-cafe-900">Administra tu negocio</h1>

        {!isConfigured ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">Supabase aún no está configurado en este entorno.</p>
            <p className="leading-relaxed">
              Copia <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code> a{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code> y define{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_URL</code> y{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>.
            </p>
            <p className="text-xs text-amber-900/80">
              Las migraciones y pruebas de RLS están en <code className="rounded bg-amber-100 px-1 py-0.5">supabase/</code>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="text-sm text-cafe-900/65">
              Ingresa con la cuenta asignada a tu local.
            </p>

            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-cafe-900">
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm text-cafe-900 focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
                placeholder="tu-correo@ejemplo.com"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-cafe-900">
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm text-cafe-900 focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900 disabled:opacity-60"
            >
              {submitting ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-cafe-900/10 pt-4 text-center">
          <Link to="/" className="text-sm font-medium text-cafe-700 hover:text-cafe-900">
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  )
}
