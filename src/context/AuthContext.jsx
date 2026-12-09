import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as api from '../services/api.js'

const AuthContext = createContext(null)

const riderProfilePhotoKey = (userId) => `aquatrack_rider_profile_photo_${userId}`
const riderProfileDetailsKey = (userId) => `aquatrack_rider_profile_details_${userId}`

const readStoredRiderProfileDetails = (userId) => {
  const savedDetails = localStorage.getItem(riderProfileDetailsKey(userId))
  if (!savedDetails) return {}

  try {
    const details = JSON.parse(savedDetails)
    return details && typeof details === 'object' && !Array.isArray(details)
      ? details
      : {}
  } catch (error) {
    console.error('Could not restore saved rider profile details.', error)
    return {}
  }
}

const withStoredRiderProfile = (user) => {
  if (!user || user.role !== 'rider') {
    return user
  }

  const profileDetails = readStoredRiderProfileDetails(user.id)
  const profilePhoto = localStorage.getItem(riderProfilePhotoKey(user.id))
  const restoredUser = { ...user, ...profileDetails }
  return {
    ...restoredUser,
    name: profileDetails.fullName || user.name,
    profilePhoto:
      profilePhoto ||
      user.profilePhoto ||
      user.profilePicturePath ||
      user.avatar ||
      user.photoUrl ||
      '',
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.restoreSession()
      .then((u) => {
        setUser(withStoredRiderProfile(u))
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
    const result = await api.login(email, password)
    const signedInUser = withStoredRiderProfile(result.user)
    setUser(signedInUser)
    return signedInUser
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
  }, [])

  const updateRiderProfile = useCallback(async (profile) => {
    if (!user) {
      throw new Error('Sign in before updating your profile.')
    }

<<<<<<< HEAD
    const { profilePhoto, ...profileFields } = profile
    const updatedUser = await api.updateRiderProfile(user.id, {
      fullName: profileFields.fullName,
      phoneNumber: profileFields.phoneNumber,
      licenseNumber: profileFields.licenseNumber,
      address: profileFields.address,
    })
    const userWithPhoto = {
      ...updatedUser,
      ...profileFields,
      name: profileFields.fullName,
      profilePhoto,
    }
    const storageKey = riderProfilePhotoKey(user.id)

    localStorage.setItem(
      riderProfileDetailsKey(user.id),
      JSON.stringify(profileFields)
    )

    if (profilePhoto) {
      localStorage.setItem(storageKey, profilePhoto)
    } else {
      localStorage.removeItem(storageKey)
    }

    setUser(userWithPhoto)
    return userWithPhoto
=======
    const updatedUser = await api.updateRiderProfile(profile)
    setUser(updatedUser)
    return updatedUser
>>>>>>> 4d17ffdb6ede154fbbe3a1d96ebb5b92354cb7cc
  }, [user])

  const updateCustomerAvatar = useCallback((avatarUrl) => {
    setUser((currentUser) =>
      currentUser
        ? {
            ...currentUser,
            avatarUrl,
            profilePicture: avatarUrl,
            photoUrl: avatarUrl,
          }
        : currentUser
    )
  }, [])

  const updateCustomerProfile = useCallback((updates) => {
    setUser((currentUser) =>
      currentUser
        ? {
            ...currentUser,
            ...updates,
            name: updates.fullName || currentUser.name,
            fullName: updates.fullName || currentUser.fullName,
            phoneNumber:
              updates.phoneNumber ||
              updates.mobileNumber ||
              currentUser.phoneNumber ||
              '',
            address: updates.address || currentUser.address || '',
          }
        : currentUser
    )
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateRiderProfile,
        updateCustomerAvatar,
        updateCustomerProfile,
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