
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Modal from './Modal.jsx'

const WARN_MS = 60 * 1000

function readTimeoutSettings() {
  const enabled =
    localStorage.getItem('aquatrack_admin_session_timeout') !== 'false'

  const savedMinutes = Number(
    localStorage.getItem('aquatrack_admin_timeout_minutes') || 15
  )

  const minutes = [5, 10, 15, 30, 60].includes(savedMinutes)
    ? savedMinutes
    : 15

  return { enabled, minutes }
}

export default function SessionTimeout() {
  const { user, logout } = useAuth()
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [settings, setSettings] = useState(readTimeoutSettings)
  const lastActive = useRef(Date.now())

  useEffect(() => {
    const updateSettings = () => {
      setSettings(readTimeoutSettings())
    }

    window.addEventListener('aquatrack-settings-changed', updateSettings)

    return () => {
      window.removeEventListener(
        'aquatrack-settings-changed',
        updateSettings
      )
    }
  }, [])

  useEffect(() => {
    if (!user || !settings.enabled) {
      setSecondsLeft(null)
      return
    }

    const idleMs = settings.minutes * 60 * 1000
    lastActive.current = Date.now()

    const reset = () => {
      lastActive.current = Date.now()
      setSecondsLeft(null)
    }

    const events = ['click', 'keydown', 'touchstart', 'scroll']

    events.forEach((event) =>
      window.addEventListener(event, reset, { passive: true })
    )

    const tick = setInterval(() => {
      const idle = Date.now() - lastActive.current
      const remaining = idleMs - idle

      if (remaining <= 0) {
        clearInterval(tick)
        setSecondsLeft(null)
        logout()
      } else if (remaining <= WARN_MS) {
        setSecondsLeft(Math.ceil(remaining / 1000))
      }
    }, 1000)

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, reset)
      )
      clearInterval(tick)
    }
  }, [user, logout, settings])

  if (!user || !settings.enabled || secondsLeft === null) {
    return null
  }

  return (
    <div className="session-timeout">
      <Modal
        icon="clock"
        title="Still there?"
        buttonLabel="Stay signed in"
        onClose={() => {
          lastActive.current = Date.now()
          setSecondsLeft(null)
        }}
        secondaryLabel="Log out"
        onSecondary={() => {
          setSecondsLeft(null)
          logout()
        }}
      >
        For your security, you will be logged out in {secondsLeft} seconds.
      </Modal>
    </div>
  )
}
