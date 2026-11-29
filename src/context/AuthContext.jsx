import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as api from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.restoreSession().then((u) => {
      setUser(u)
      setLoading(false)
    })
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

<<<<<<< HEAD
  const updateRiderProfile = useCallback(async (profile) => {
    if (!user) throw new Error('Sign in before updating your profile.')
    const updatedUser = await api.updateRiderProfile(user.id, profile)
    setUser(updatedUser)
    return updatedUser
  }, [user])

  return <AuthContext.Provider value={{ user, loading, login, logout, updateRiderProfile }}>{children}</AuthContext.Provider>
=======
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
}

export const useAuth = () => useContext(AuthContext)

export const homeForRole = (role) => ({ customer: '/home', rider: '/rider', admin: '/admin' }[role] || '/login')
