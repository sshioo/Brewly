import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  getCurrentSession,
  signInWithEmail,
  signOut as authSignOut,
  subscribeToAuthChanges,
} from '../services/authService'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true
    getCurrentSession()
      .then((initialSession) => {
        if (active) {
          setSession(initialSession)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setSession(null)
          setLoading(false)
        }
      })

    const unsubscribe = subscribeToAuthChanges((nextSession) => {
      if (active) {
        setSession(nextSession)
        setLoading(false)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      isConfigured: isSupabaseConfigured,
      session,
      user: session?.user ?? null,
      loading,
      signIn: signInWithEmail,
      signOut: authSignOut,
    }),
    [session, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
