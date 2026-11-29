import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import Modal from './Modal.jsx'

const IDLE_MS = 15 * 60 * 1000 // log out after 15 minutes of no activity
const WARN_MS = 60 * 1000 // warn during the last minute

/** Warns the user before an idle session is closed (HCI + security requirement). */
export default function SessionTimeout() {
  const { user, logout } = useAuth()
  const [secondsLeft, setSecondsLeft] = useState(null)
  const lastActive = useRef(Date.now())

  useEffect(() => {
    if (!user) return
    lastActive.current = Date.now()
    const reset = () => {
      if (secondsLeft === null) lastActive.current = Date.now()
    }
    const events = ['click', 'keydown', 'touchstart', 'scroll']
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))

    const tick = setInterval(() => {
      const idle = Date.now() - lastActive.current
      if (idle >= IDLE_MS) {
        setSecondsLeft(null)
        logout()
      } else if (idle >= IDLE_MS - WARN_MS) {
        setSecondsLeft(Math.ceil((IDLE_MS - idle) / 1000))
      }
    }, 1000)

    return () => {
      events.forEach((e) => window.removeEventListener(e, reset))
      clearInterval(tick)
    }
  }, [user, logout, secondsLeft])

  if (!user || secondsLeft === null) return null
  return (
<<<<<<< HEAD
    <Modal
      icon="clock"
      title="Still there?"
      buttonLabel="Stay signed in"
      onClose={() => { lastActive.current = Date.now(); setSecondsLeft(null) }}
      secondaryLabel="Log out"
      onSecondary={() => { setSecondsLeft(null); logout() }}
    >
      For your security you will be logged out in {secondsLeft} seconds.
    </Modal>
=======
    <div className="session-timeout">
      <Modal
        icon="clock"
        title="Still there?"
        buttonLabel="Stay signed in"
        onClose={() => { lastActive.current = Date.now(); setSecondsLeft(null) }}
        secondaryLabel="Log out"
        onSecondary={() => { setSecondsLeft(null); logout() }}
      >
        For your security you will be logged out in {secondsLeft} seconds.
      </Modal>
    </div>
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
  )
}
