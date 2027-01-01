import { supabase } from '../lib/supabase'

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado en este entorno.')
  }
  return supabase
}

export async function getCurrentSession() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export function subscribeToAuthChanges(callback) {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return () => data.subscription.unsubscribe()
}

export async function signInWithEmail(email, password, captchaToken) {
  const client = ensureClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
    options: { captchaToken },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const client = ensureClient()
  const { error } = await client.auth.signOut()
  if (error) throw error
}

// Supabase solo acepta esta dirección si está en Authentication > URL Configuration.
const adminUrl = () => `${window.location.origin}/admin`

export async function signUpWithEmail(email, password, negocio, captchaToken) {
  const { data, error } = await ensureClient().auth.signUp({
    email: email.trim(),
    password,
    options: { captchaToken, emailRedirectTo: adminUrl(), data: { full_name: negocio.owner, negocio } },
  })
  if (error) throw error
  return data
}

export async function resendConfirmation(email, captchaToken) {
  const { error } = await ensureClient().auth.resend({ type: 'signup', email: email.trim(), options: { captchaToken, emailRedirectTo: adminUrl() } })
  if (error) throw error
}

export async function requestPasswordReset(email, captchaToken) {
  const { error } = await ensureClient().auth.resetPasswordForEmail(email.trim(), { captchaToken, redirectTo: adminUrl() })
  if (error) throw error
}

export async function updatePassword(password) {
  const { error } = await ensureClient().auth.updateUser({ password })
  if (error) throw error
}
