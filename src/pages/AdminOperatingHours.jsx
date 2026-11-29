import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { formatOperatingTime, useAdminStore } from '../context/AdminStoreContext.jsx'

const timeOptions = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2)
  const minute = index % 2 === 0 ? '00' : '30'
  return `${String(hour).padStart(2, '0')}:${minute}`
})

export default function AdminOperatingHours() {
  const navigate = useNavigate()
  const { store, saveOperatingHours, saveFeedback, clearSaveFeedback } = useAdminStore()
  const [hours, setHours] = useState(() => store.operatingHours.map((entry) => ({ ...entry })))
  const showSaved = saveFeedback?.screen === 'operating-hours'

  const updateDay = (day, changes) => {
    setHours((current) => current.map((entry) => (
      entry.day === day ? { ...entry, ...changes } : entry
    )))
  }

  const handleSave = () => {
    saveOperatingHours(hours)
  }

  return (
    <div className="screen with-nav admin-screen admin-store-screen admin-operating-hours-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings/store')} aria-label="Back to Store Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Operating Hours</h1>
      </header>

      <section className="admin-hours-list" aria-label="Daily operating hours">
        {hours.map((entry) => (
          <article className={`admin-hours-day-card${entry.isOpen ? '' : ' is-closed'}`} key={entry.day}>
            <div className="admin-hours-day-heading">
              <strong>{entry.day}</strong>
              <span className={entry.isOpen ? 'is-open' : 'is-closed'}>• {entry.isOpen ? 'Open' : 'Closed'}</span>
            </div>
            <div className="admin-hours-day-controls">
              <label className="admin-hours-time">
                <span className="sr-only">{entry.day} opening time</span>
                <select
                  value={entry.openTime}
                  disabled={!entry.isOpen}
                  onChange={(event) => updateDay(entry.day, { openTime: event.target.value })}
                >
                  {timeOptions.map((time) => <option value={time} key={time}>{formatOperatingTime(time)}</option>)}
                </select>
              </label>
              <span className="admin-hours-separator">to</span>
              <label className="admin-hours-time">
                <span className="sr-only">{entry.day} closing time</span>
                <select
                  value={entry.closeTime}
                  disabled={!entry.isOpen}
                  onChange={(event) => updateDay(entry.day, { closeTime: event.target.value })}
                >
                  {timeOptions.map((time) => <option value={time} key={time}>{formatOperatingTime(time)}</option>)}
                </select>
              </label>
              <button
                type="button"
                className={`admin-hours-toggle${entry.isOpen ? ' active' : ''}`}
                role="switch"
                aria-checked={entry.isOpen}
                aria-label={`${entry.isOpen ? 'Close' : 'Open'} ${entry.day}`}
                onClick={() => updateDay(entry.day, { isOpen: !entry.isOpen })}
              >
                <span />
              </button>
            </div>
          </article>
        ))}
      </section>

      <button type="button" className="admin-account-primary-btn admin-hours-save-btn" onClick={handleSave}>Save changes</button>

      {showSaved && (
        <div className="admin-account-modal-overlay">
          <section className="admin-account-modal admin-store-saved-modal" role="dialog" aria-modal="true" aria-labelledby="operating-hours-saved-title">
            <span className="admin-store-saved-icon"><Icon name="check" size={23} color="#FFFFFF" /></span>
            <h2 id="operating-hours-saved-title">Saved Changes</h2>
            <button
              type="button"
              className="admin-account-primary-btn"
              onClick={() => {
                clearSaveFeedback()
                navigate('/admin/settings/store')
              }}
            >
              Done
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
