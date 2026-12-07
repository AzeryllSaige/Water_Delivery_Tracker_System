
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getAdminActiveSessions,
  revokeAdminActiveSession,
  revokeOtherAdminActiveSessions,
} from '../services/api.js'
import './AdminActiveSessions.css'

export default function AdminActiveSessions() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmAction, setConfirmAction] = useState(null)

  async function loadSessions() {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminActiveSessions()
      setSessions(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load active sessions:', err)
      setError(err.message || 'Unable to load active sessions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSessions()
  }, [])

  function formatDate(dateValue) {
    if (!dateValue) return 'Date unavailable'

    const date = new Date(dateValue)

    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable'
    }

    return date.toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  function openTerminateSession(session) {
    setConfirmAction({
      type: 'single',
      session,
    })
  }

  function openTerminateOthers() {
    setConfirmAction({
      type: 'others',
    })
  }

  function closeConfirmation() {
    if (!actionLoading) {
      setConfirmAction(null)
    }
  }

  async function handleConfirmAction() {
    if (!confirmAction) return

    try {
      setActionLoading(true)
      setError('')
      setMessage('')

      if (confirmAction.type === 'single') {
        const session = confirmAction.session

        await revokeAdminActiveSession(session.sessionId)

        setConfirmAction(null)

        if (session.isCurrentSession) {
          await logout()
          navigate('/login', { replace: true })
          return
        }

        await loadSessions()
        setMessage('Session terminated successfully.')
      }

      if (confirmAction.type === 'others') {
        const result = await revokeOtherAdminActiveSessions()

        setConfirmAction(null)

        await loadSessions()

        setMessage(
          `${result?.terminatedCount ?? 0} other session(s) terminated successfully.`
        )
      }
    } catch (err) {
      console.error('Failed to terminate session:', err)
      setError(err.message || 'Unable to terminate session.')
      setConfirmAction(null)
    } finally {
      setActionLoading(false)
    }
  }

  const otherSessionCount = sessions.filter(
    (session) => !session.isCurrentSession
  ).length

  const isTerminateOthers = confirmAction?.type === 'others'
  const isCurrentSession = confirmAction?.session?.isCurrentSession

  return (
    <div className="screen with-nav admin-screen admin-active-sessions-screen">

      {/* HEADER */}
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings/security')}
          aria-label="Back to Security"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Active Sessions</h1>
      </header>

      {/* INTRO */}
      <div className="admin-active-sessions-intro">
        <span>
          <Icon name="monitor-smartphone" size={23} color="#0B6E99" />
        </span>

        <div>
          <strong>Manage Your Logged-in Devices</strong>
          <p>
            Review devices currently signed in to your administrator account.
            Terminate sessions you no longer recognize.
          </p>
        </div>
      </div>

      {/* SESSION SUMMARY */}
      <div className="admin-active-sessions-summary">
        <div>
          <span className="admin-active-sessions-summary-icon">
            <Icon name="monitor" size={19} color="#0B6E99" />
          </span>

          <div>
            <strong>{sessions.length}</strong>
            <small>Active Sessions</small>
          </div>
        </div>

        <div>
          <span className="admin-active-sessions-summary-icon">
            <Icon name="shield-check" size={19} color="#15803D" />
          </span>

          <div>
            <strong>{otherSessionCount}</strong>
            <small>Other Devices</small>
          </div>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="admin-active-sessions-toolbar">
        <div>
          <strong>Signed-in Devices</strong>
          <small>
            {sessions.length} {sessions.length === 1 ? 'device' : 'devices'}
          </small>
        </div>

        <button
          type="button"
          onClick={loadSessions}
          disabled={loading || actionLoading}
        >
          <Icon name="refresh-cw" size={16} color="#0B6E99" />
          Refresh
        </button>
      </div>

      {/* FEEDBACK */}
      {message && (
        <div className="admin-active-sessions-feedback success">
          <Icon name="check-circle" size={17} color="#15803D" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="admin-active-sessions-feedback error">
          <Icon name="alert-circle" size={17} color="#DC2626" />
          <span>{error}</span>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="admin-active-sessions-message">
          <Icon name="loader-circle" size={25} color="#0B6E99" />
          <p>Loading active sessions...</p>
        </div>

      ) : error && sessions.length === 0 ? (
        <div className="admin-active-sessions-message">
          <Icon name="alert-circle" size={30} color="#DC2626" />
          <strong>Unable to load sessions</strong>
          <button type="button" onClick={loadSessions}>
            Try Again
          </button>
        </div>

      ) : sessions.length === 0 ? (
        <div className="admin-active-sessions-message">
          <Icon name="monitor-off" size={30} color="#94A3B8" />
          <strong>No active sessions found</strong>
          <p>Your active login sessions will appear here.</p>
        </div>

      ) : (
        /* SESSION LIST */
        <div className="admin-active-sessions-list">
          {sessions.map((session) => (
            <article
              className="admin-active-session-item"
              key={session.sessionId}
            >
              <div className="admin-active-session-icon">
                <Icon
                  name="monitor-smartphone"
                  size={21}
                  color="#0B6E99"
                />
              </div>

              <div className="admin-active-session-content">
                <div className="admin-active-session-heading">
                  <strong>
                    {session.deviceName || 'Unknown Device'}
                  </strong>

                  {session.isCurrentSession && (
                    <span className="admin-active-session-current">
                      This device
                    </span>
                  )}
                </div>

                <p>
                  IP Address: {session.ipAddress || 'Unavailable'}
                </p>

                <div className="admin-active-session-dates">
                  <small>
                    <Icon name="calendar-clock" size={13} color="#8498A5" />
                    Login: {formatDate(session.createdAt)}
                  </small>

                  <small>
                    <Icon name="clock" size={13} color="#8498A5" />
                    Expires: {formatDate(session.expiresAt)}
                  </small>
                </div>

                {session.lastActivityAt && (
                  <small className="admin-active-session-activity">
                    Last activity: {formatDate(session.lastActivityAt)}
                  </small>
                )}

                <button
                  type="button"
                  className="admin-active-session-revoke"
                  disabled={actionLoading}
                  onClick={() => openTerminateSession(session)}
                >
                  <Icon name="log-out" size={15} />
                  {session.isCurrentSession
                    ? 'Log out this device'
                    : 'Terminate Session'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* LOG OUT OTHER DEVICES */}
      {!loading && sessions.length > 0 && (
        <button
          type="button"
          className="admin-active-sessions-logout-others"
          onClick={openTerminateOthers}
          disabled={actionLoading || otherSessionCount === 0}
        >
          <Icon name="log-out" size={17} />
          Log Out All Other Sessions
        </button>
      )}

      {/* CUSTOM CONFIRMATION MODAL */}
      {confirmAction && (
        <div
          className="admin-session-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeConfirmation()
            }
          }}
        >
          <div
            className="admin-session-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="session-modal-title"
            aria-describedby="session-modal-description"
          >
            <div className="admin-session-modal-icon">
              <Icon name="shield-alert" size={28} color="#DC2626" />
            </div>

            <h2 id="session-modal-title">
              {isTerminateOthers
                ? 'Log Out Other Sessions?'
                : isCurrentSession
                  ? 'Log Out This Device?'
                  : 'Terminate Session?'}
            </h2>

            <p id="session-modal-description">
              {isTerminateOthers
                ? `This will log out all ${otherSessionCount} other session(s). Your current device will remain logged in.`
                : isCurrentSession
                  ? 'You will be logged out of AquaTrack on this device. You will need to sign in again to continue.'
                  : `Are you sure you want to terminate the session on ${confirmAction.session.deviceName || 'this device'}? That device will no longer be able to access your account.`}
            </p>

            <div className="admin-session-modal-actions">
              <button
                type="button"
                className="admin-session-modal-cancel"
                onClick={closeConfirmation}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="admin-session-modal-confirm"
                onClick={handleConfirmAction}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <Icon name="loader-circle" size={16} />
                    Processing...
                  </>
                ) : (
                  isTerminateOthers
                    ? 'Log Out All'
                    : isCurrentSession
                      ? 'Log Out'
                      : 'Terminate Session'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
