import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useI18n, translateText } from '../i18n.jsx'
import * as api from '../services/api.js'

function getIdentityId(user) {
  return user?.id ?? user?.userId ?? user?.customerId ?? user?.email ?? 'current'
}

function getSavedProfile(identityId) {
  try {
    return JSON.parse(
      localStorage.getItem(`aquatrack_profile_${identityId}`) || 'null'
    )
  } catch {
    return null
  }
}

function getFirstValue(sources, keys) {
  for (const source of sources) {
    for (const key of keys) {
      const value = source?.[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return ''
}

function getAddress(source) {
  const directAddress = getFirstValue([source], [
    'address',
    'deliveryAddress',
    'streetAddress',
  ])
  if (directAddress) return directAddress

  return [
    source?.street,
    source?.barangay,
    source?.municipality ?? source?.city,
    source?.province,
    source?.additionalNotes,
  ]
    .filter((part) => typeof part === 'string' && part.trim())
    .map((part) => part.trim())
    .join(', ')
}

function hasIncompleteProfile(user, profile, saved) {
  const sources = [saved, profile, user]
  const fullName = getFirstValue(sources, ['fullName', 'name'])
  const phoneNumber = getFirstValue(sources, [
    'phoneNumber',
    'mobileNumber',
    'contactNumber',
  ])
  const address = sources.map(getAddress).find(Boolean) || ''

  return !fullName || !phoneNumber || !address
}

function getCustomerProfile(profile) {
  return profile?.data ?? profile?.profile ?? profile
}

export default function ProfileCompletionBanner() {
  const navigate = useNavigate()
  const { user, loading } = useAuth()
  const { language } = useI18n()
  const [incomplete, setIncomplete] = useState(false)

  const role = String(user?.role ?? user?.accountType ?? '').toLowerCase()
  const identityId = getIdentityId(user)
  const t = (text) => translateText(text, language)

  useEffect(() => {
    if (loading || !user || role !== 'customer') {
      setIncomplete(false)
      return
    }

    let active = true
    const saved = getSavedProfile(identityId)
    const updatePrompt = (profile) => {
      if (!active) return
      setIncomplete(
        hasIncompleteProfile(
          user,
          getCustomerProfile(profile),
          saved
        )
      )
    }

    updatePrompt(null)
    api.getProfile().then(updatePrompt).catch(() => {})

    return () => {
      active = false
    }
  }, [identityId, loading, role, user])

  if (!incomplete || role !== 'customer') return null

  return (
    <aside className="profile-completion-banner" role="status">
      <span className="profile-completion-banner-icon" aria-hidden="true">
        <Icon name="user" size={19} color="#0b6e99" />
      </span>
      <p className="profile-completion-banner-copy">
        {t(
          'Complete your profile by adding your delivery and contact details for faster ordering.'
        )}
      </p>
      <button
        type="button"
        className="profile-completion-banner-action"
        onClick={() => navigate('/profile/edit')}
      >
        <span className="profile-completion-banner-action-label">
          {t('Add Details')}
        </span>
        <span
          className="profile-completion-banner-action-icon"
          aria-hidden="true"
        >
          <Icon name="arrow-right" size={16} />
        </span>
      </button>
    </aside>
  )
}
