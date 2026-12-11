import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService, getAccessToken } from '../services/auth'
import { supabase, onAuthStateChange } from '../lib/supabaseClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const login = useCallback(async (email, password) => {
    try {
      setError(null)
      const { user: loggedInUser, session } = await authService.login(email, password)
      setUser(loggedInUser)
      return { user: loggedInUser, token: session?.access_token }
    } catch (err) {
      setError(err.message || 'Login failed')
      throw err
    }
  }, [])

  const register = useCallback(async (email, password, fullName) => {
    try {
      setError(null)
      const { user: registeredUser, session } = await authService.register(email, password, fullName)
      // After registration, we need to initialize default categories
      // This can be done in the callback or after user profile is created
      setUser(registeredUser)
      return { user: registeredUser, token: session?.access_token }
    } catch (err) {
      setError(err.message || 'Registration failed')
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
      setUser(null)
    } catch (err) {
      console.error('Logout error:', err)
      setUser(null)
    }
  }, [])

  const fetchUser = useCallback(async () => {
    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  // Set up auth state listener
  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
      }
      setLoading(false)
    })

    // Initial check
    fetchUser()

    return () => {
      subscription.unsubscribe()
    }
  }, [fetchUser])

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    refetch: fetchUser,
    getAccessToken,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}