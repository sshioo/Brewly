import { useEffect, useMemo, useState } from 'react'
import { arrivedToSetPassword, isSupabaseConfigured } from '../lib/supabase'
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
  const [needsPassword, setNeedsPassword] = useState(arrivedToSetPassword)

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
      needsPassword: Boolean(session) && needsPassword,
      finishPassword: () => setNeedsPassword(false),
    }),
    [session, loading, needsPassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
