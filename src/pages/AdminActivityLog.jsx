
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { getAdminActivityLogs } from '../services/api.js'
import './AdminActivityLog.css'

export default function AdminActivityLog() {
  const navigate = useNavigate()

  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadActivities() {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminActivityLogs(100)

      setActivities(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Failed to load admin activity logs:', err)
      setError(err.message || 'Unable to load activity logs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadActivities()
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
    <div className="screen with-nav admin-screen admin-activity-log-screen">

      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings/security')}
          aria-label="Back to Security"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Admin Activity Log</h1>
      </header>

      <div className="admin-activity-log-intro">
        <div className="admin-activity-log-intro-icon">
          <Icon name="clipboard-list" size={23} color="#0B6E99" />
        </div>

        <div>
          <strong>Administrator Activities</strong>
          <p>Monitor important actions performed by administrators.</p>
        </div>
      </div>

      <div className="admin-activity-log-toolbar">
        <div>
          <strong>Recent Activities</strong>
          <small>
            {activities.length} {activities.length === 1 ? 'record' : 'records'}
          </small>
        </div>

        <button
          type="button"
          onClick={loadActivities}
          disabled={loading}
          aria-label="Refresh activity logs"
        >
          <Icon name="refresh-cw" size={17} color="#0B6E99" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="admin-activity-log-message">
          <Icon name="loader-circle" size={24} color="#0B6E99" />
          <p>Loading activity logs...</p>
        </div>
      ) : error ? (
        <div className="admin-activity-log-message error">
          <Icon name="alert-circle" size={24} color="#DC2626" />
          <p>{error}</p>

          <button type="button" onClick={loadActivities}>
            Try Again
          </button>
        </div>
      ) : activities.length === 0 ? (
        <div className="admin-activity-log-message">
          <Icon name="clipboard-list" size={30} color="#94A3B8" />
          <strong>No activities yet</strong>
          <p>Administrator actions will appear here when recorded.</p>
        </div>
      ) : (
        <div className="admin-activity-log-list">
          {activities.map((activity) => (
            <article
              className="admin-activity-log-item"
              key={activity.activityLogId}
            >
              <div className="admin-activity-log-item-icon">
                <Icon name="activity" size={18} color="#0B6E99" />
              </div>

              <div className="admin-activity-log-item-content">
                <div className="admin-activity-log-item-heading">
                  <strong>{activity.action}</strong>
                  <small>{formatDate(activity.createdAt)}</small>
                </div>

                <p>{activity.description}</p>

                <span className="admin-activity-log-admin">
                  <Icon name="user-round" size={13} color="#64748B" />
                  {activity.adminName || 'Unknown Admin'}
                </span>

                {activity.entityType && (
                  <span className="admin-activity-log-entity">
                    {activity.entityType}
                    {activity.entityId ? ` #${activity.entityId}` : ''}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

    </div>
  )
}
