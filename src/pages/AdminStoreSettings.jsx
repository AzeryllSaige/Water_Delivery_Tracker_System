
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminStore } from '../context/AdminStoreContext.jsx'

export default function AdminStoreSettings() {
  const navigate = useNavigate()
  const { store } = useAdminStore()

  return (
    <div className="screen with-nav admin-screen admin-store-screen">
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label="Back to Admin Settings"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Store Settings</h1>
      </header>

      <section className="admin-store-card">
        <div className="admin-store-section-header">
          <h2>STORE DETAILS</h2>

          <button
            type="button"
            className="admin-store-edit-btn"
            onClick={() => navigate('/admin/settings/store/edit')}
          >
            Edit
          </button>
        </div>

        <div className="admin-store-detail-row">
          <span>Store name</span>
          <strong>{store.storeName}</strong>
        </div>

        <div className="admin-store-detail-row">
          <span>Address</span>
          <strong>{store.address}</strong>
        </div>

        <div className="admin-store-detail-row">
          <span>Contact number</span>
          <strong>{store.contactNumber}</strong>
        </div>

        <div className="admin-store-detail-row">
          <span>Email</span>
          <strong>{store.email}</strong>
        </div>
      </section>

      <section className="admin-store-card admin-store-operations">
        <h2>OPERATIONS</h2>

        <button
          type="button"
          className="admin-store-operation-row"
          onClick={() => navigate('/admin/settings/store/hours')}
        >
          <span className="admin-store-operation-copy">
            <strong>Operating hours</strong>
            <small>Set your store&apos;s business hours</small>
            <span>{store.businessHoursLabel}</span>
          </span>

          <Icon name="chevron-right" size={15} color="#94A3B8" />
        </button>
      </section>
    </div>
  )
}
