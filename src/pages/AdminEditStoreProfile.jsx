
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminStore } from '../context/AdminStoreContext.jsx'

export default function AdminEditStoreProfile() {
  const navigate = useNavigate()
  const { store, updateStoreProfile } = useAdminStore()

  const [form, setForm] = useState({
    storeName: store.storeName,
    address: store.address,
    contactNumber: store.contactNumber,
    email: store.email,
  })

  const [showSaved, setShowSaved] = useState(false)

  const updateField = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    updateStoreProfile(form)
    setShowSaved(true)
  }

  return (
    <div className="screen with-nav admin-screen admin-store-screen admin-edit-store-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings/store')}
          aria-label="Back to Store Settings"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Edit Store Profile</h1>
      </header>

      <form className="admin-store-form" onSubmit={handleSubmit}>
        <section className="admin-store-card admin-store-edit-fields">
          <label className="admin-form-field">
            <span>Store name</span>
            <input
              required
              value={form.storeName}
              onChange={(event) =>
                updateField('storeName', event.target.value)
              }
            />
          </label>

          <label className="admin-form-field">
            <span>Store address</span>
            <input
              required
              value={form.address}
              onChange={(event) =>
                updateField('address', event.target.value)
              }
            />
          </label>

          <label className="admin-form-field">
            <span>Contact number</span>
            <input
              required
              type="tel"
              value={form.contactNumber}
              onChange={(event) =>
                updateField('contactNumber', event.target.value)
              }
            />
          </label>

          <label className="admin-form-field">
            <span>Email address</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) =>
                updateField('email', event.target.value)
              }
            />
          </label>
        </section>

        <div className="admin-store-form-actions">
          <button
            type="submit"
            className="admin-account-primary-btn"
          >
            Save changes
          </button>

          <button
            type="button"
            className="admin-account-secondary-btn"
            onClick={() => navigate('/admin/settings/store')}
          >
            Cancel
          </button>
        </div>
      </form>

      {showSaved && (
        <div className="admin-account-modal-overlay">
          <section
            className="admin-account-modal admin-store-saved-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="store-saved-title"
          >
            <span className="admin-store-saved-icon">
              <Icon name="check" size={23} color="#FFFFFF" />
            </span>

            <h2 id="store-saved-title">Saved Changes</h2>

            <button
              type="button"
              className="admin-account-primary-btn"
              onClick={() => navigate('/admin/settings/store')}
            >
              Done
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
