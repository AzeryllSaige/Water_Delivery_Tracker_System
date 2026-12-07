
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { getAdminLoginHistory } from '../services/api.js'
import './AdminLoginHistory.css'

export default function AdminLoginHistory() {
  const navigate = useNavigate()

  const [histories, setHistories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadHistory() {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminLoginHistory(100)

      setHistories(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load login history:', err)
      setError(err.message || 'Unable to load login history.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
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

  return (
    <div className="screen with-nav admin-screen admin-login-history-screen">

      {/* HEADER */}
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings/security')}
          aria-label="Back to Security"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Login History</h1>
      </header>

      {/* INTRO */}
      <div className="admin-login-history-intro">
        <span>
          <Icon name="clock" size={23} color="#0B6E99" />
        </span>

        <div>
          <strong>Account Sign-in Activity</strong>
          <p>
            Review successful and failed login attempts recorded by AquaTrack.
          </p>
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="admin-login-history-toolbar">
        <div>
          <strong>Recent Login Attempts</strong>
          <small>
            {histories.length} {histories.length === 1 ? 'record' : 'records'}
          </small>
        </div>

        <button
          type="button"
          onClick={loadHistory}
          disabled={loading}
        >
          <Icon name="refresh-cw" size={16} color="#0B6E99" />
          Refresh
        </button>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="admin-login-history-message">
          <Icon name="loader-circle" size={25} color="#0B6E99" />
          <p>Loading login history...</p>
        </div>

      ) : error ? (
        /* ERROR */
        <div className="admin-login-history-message error">
          <Icon name="alert-circle" size={25} color="#DC2626" />
          <p>{error}</p>

          <button type="button" onClick={loadHistory}>
            Try Again
          </button>
        </div>

      ) : histories.length === 0 ? (
        /* EMPTY */
        <div className="admin-login-history-message">
          <Icon name="clock" size={30} color="#94A3B8" />
          <strong>No login history yet</strong>
          <p>New login attempts will appear here.</p>
        </div>

      ) : (
        /* HISTORY LIST */
        <div className="admin-login-history-list">
          {histories.map((history) => (
            <article
              className="admin-login-history-item"
              key={history.loginHistoryId}
            >
              <div className={`admin-login-history-icon ${
                history.isSuccessful ? 'success' : 'failed'
              }`}>
                <Icon
                  name={history.isSuccessful ? 'check-circle' : 'x-circle'}
                  size={19}
                  color={history.isSuccessful ? '#15803D' : '#DC2626'}
                />
              </div>

              <div className="admin-login-history-content">
                <div className="admin-login-history-heading">
                  <strong>
                    {history.isSuccessful
                      ? 'Successful Login'
                      : 'Failed Login'}
                  </strong>

                  <span className={
                    history.isSuccessful ? 'success' : 'failed'
                  }>
                    {history.status || (
                      history.isSuccessful ? 'Successful' : 'Failed'
                    )}
                  </span>
                </div>

                <p className="admin-login-history-email">
                  {history.email}
                </p>

                <p className="admin-login-history-user">
                  Account: {history.userName || 'Unknown User'}
                </p>

                {!history.isSuccessful && history.failureReason && (
                  <p className="admin-login-history-reason">
                    Reason: {history.failureReason}
                  </p>
                )}

                <small>
                  <Icon name="calendar-clock" size={13} color="#8498A5" />
                  {formatDate(history.createdAt)}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}

    </div>
  )
}
