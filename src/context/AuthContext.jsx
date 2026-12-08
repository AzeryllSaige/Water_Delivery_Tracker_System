import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as api from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.restoreSession()
      .then((u) => {
        setUser(u)
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // If any request comes back 401 (expired/revoked token), sign the user out.
  useEffect(() => {
    const handleExpired = () => setUser(null)

    window.addEventListener(api.AUTH_EXPIRED_EVENT, handleExpired)

    return () => {
      window.removeEventListener(api.AUTH_EXPIRED_EVENT, handleExpired)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const { user } = await api.login(email, password)
    setUser(user)
    return user
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
  }, [])

  const updateRiderProfile = useCallback(async (profile) => {
    if (!user) {
      throw new Error('Sign in before updating your profile.')
    }

    const updatedUser = await api.updateRiderProfile(user.id, profile)
    setUser(updatedUser)
    return updatedUser
  }, [user])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateRiderProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export const homeForRole = (role) => ({
  customer: '/home',
  rider: '/rider',
  admin: '/admin',
}[role] || '/login')