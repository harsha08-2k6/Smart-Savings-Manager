import { supabase, signUp, signIn, signOut, getCurrentUser, onAuthStateChange } from '../lib/supabaseClient'

export const authService = {
  async register(email, password, fullName) {
    const { data, error } = await signUp(email, password, fullName)
    if (error) throw error
    return data
  },

  async login(email, password) {
    const { data, error } = await signIn(email, password)
    if (error) throw error
    return data
  },

  async logout() {
    const { error } = await signOut()
    if (error) throw error
  },

  async getCurrentUser() {
    const user = await getCurrentUser()
    return user
  },

  onAuthStateChange(callback) {
    return onAuthStateChange(callback)
  },
}

// Helper to get access token for FastAPI calls
export const getAccessToken = async () => {
  const { data: { session } } = await supabase.auth.getSession()
  return session?.access_token
}