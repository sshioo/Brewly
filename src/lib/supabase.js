import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Se lee antes de createClient, que limpia el hash al procesar el enlace del correo.
const authParams = new URLSearchParams(globalThis.location?.hash.slice(1))
export const arrivedToSetPassword = ['recovery', 'invite'].includes(authParams.get('type'))
export const authLinkFailed = authParams.has('error_code')

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
