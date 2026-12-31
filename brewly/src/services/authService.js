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

export async function signInWithEmail(email, password) {
  const client = ensureClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const client = ensureClient()
  const { error } = await client.auth.signOut()
  if (error) throw error
}
