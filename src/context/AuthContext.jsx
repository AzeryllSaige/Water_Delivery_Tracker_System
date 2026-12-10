import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as api from '../services/api.js'

const AuthContext = createContext(null)

const riderProfilePhotoKey = (userId) => `aquatrack_rider_profile_photo_${userId}`
const riderProfileDetailsKey = (userId) => `aquatrack_rider_profile_details_${userId}`
const adminProfilePhotoKey = (userId) => `aquatrack_admin_profile_photo_${userId}`
const adminProfileDetailsKey = (userId) => `aquatrack_admin_profile_details_${userId}`

const isAdminRole = (role) => {
  const normalizedRole = String(role || '').trim().toLowerCase()
  return normalizedRole === 'admin' || normalizedRole === 'administrator'
}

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

const readStoredAdminProfileDetails = (userId) => {
  const savedDetails = localStorage.getItem(adminProfileDetailsKey(userId))
  if (!savedDetails) return {}

  try {
    const details = JSON.parse(savedDetails)
    return details && typeof details === 'object' && !Array.isArray(details)
      ? details
      : {}
  } catch (error) {
    console.error('Could not restore saved administrator profile details.', error)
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
    ...api.getProfileAddressFields(restoredUser),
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

const withStoredAdminProfile = (user) => {
  if (!user || !isAdminRole(user.role ?? user.accountType)) {
    return user
  }

  const identityId = user.id ?? user.userId ?? 'current'
  const profileDetails = readStoredAdminProfileDetails(identityId)
  const profilePhoto = localStorage.getItem(adminProfilePhotoKey(identityId))
  const restoredUser = {
    ...user,
    ...profileDetails,
    ...api.getProfileAddressFields({ ...user, ...profileDetails }),
    name: profileDetails.fullName || user.name,
  }
  if (!profilePhoto) return restoredUser

  return {
    ...restoredUser,
    profilePhoto,
    profilePicturePath: profilePhoto,
    profilePicture: profilePhoto,
    avatarUrl: profilePhoto,
    photoUrl: profilePhoto,
  }
}

const withStoredProfile = (user) =>
  withStoredAdminProfile(withStoredRiderProfile(user))

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.restoreSession()
      .then((u) => {
        setUser(withStoredProfile(u))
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
    const signedInUser = withStoredProfile(result.user)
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

 
    const { profilePhoto, ...profileFields } = profile
    const updatedUser = await api.updateRiderProfile({
      fullName: profileFields.fullName,
      phoneNumber: profileFields.phoneNumber,
      licenseNumber: profileFields.licenseNumber,
      address: profileFields.address,
      barangay: profileFields.barangay,
      municipality: profileFields.municipality,
      province: profileFields.province,
      additionalNotes: profileFields.additionalNotes,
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
  }, [user])

  const updateAdminProfile = useCallback(async (profile) => {
    if (!user || !isAdminRole(user.role ?? user.accountType)) {
      throw new Error('Sign in using an administrator account to update this profile.')
    }

    const locationFields = api.getProfileAddressFields(profile)
    const profileFields = {
      fullName: profile.fullName,
      email: profile.email ?? user.email,
      phoneNumber: profile.phoneNumber || '',
      ...locationFields,
      address: api.formatProfileAddress({ ...locationFields, address: '' }),
    }
    const updatedUser = await api.updateAdminProfile(profileFields)
    const identityId = user.id ?? user.userId ?? 'current'
    localStorage.setItem(
      adminProfileDetailsKey(identityId),
      JSON.stringify(profileFields)
    )
    const userWithProfile = {
      ...user,
      ...updatedUser,
      ...profileFields,
      name: profileFields.fullName || updatedUser.fullName || user.name,
      fullName: profileFields.fullName || updatedUser.fullName || user.fullName,
    }
    setUser(userWithProfile)
    return userWithProfile
  }, [user])

  const updateAdminAvatar = useCallback((profilePicturePath) => {
    if (!user || !isAdminRole(user.role ?? user.accountType)) {
      throw new Error('Sign in using an administrator account to update this profile.')
    }

    const identityId = user.id ?? user.userId ?? 'current'
    localStorage.setItem(adminProfilePhotoKey(identityId), profilePicturePath)
    setUser((currentUser) => currentUser
      ? {
          ...currentUser,
          profilePhoto: profilePicturePath,
          profilePicturePath,
          profilePicture: profilePicturePath,
          avatarUrl: profilePicturePath,
          photoUrl: profilePicturePath,
        }
      : currentUser)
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
            address: updates.address ?? currentUser.address ?? '',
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
        updateAdminProfile,
        updateAdminAvatar,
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