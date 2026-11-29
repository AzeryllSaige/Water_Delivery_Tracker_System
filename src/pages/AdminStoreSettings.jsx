import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAdminStore } from '../context/AdminStoreContext.jsx'

export default function AdminStoreSettings() {
  const navigate = useNavigate()
  const { store } = useAdminStore()
  const isOpen = store.operatingHours.some((day) => day.isOpen)

  return (
    <div className="screen with-nav admin-screen admin-store-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings')} aria-label="Back to Admin Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Store Settings</h1>
      </header>

      <section className="admin-store-summary-card">
        <span className="admin-store-logo-badge">KM</span>
        <div className="admin-store-summary-copy">
          <strong>{store.storeName}</strong>
          <span className={isOpen ? 'is-open' : 'is-closed'}>• {isOpen ? 'Open now' : 'Closed'}</span>
        </div>
        <button type="button" className="admin-store-edit-btn" onClick={() => navigate('/admin/settings/store/edit')}>Edit</button>
      </section>

      <section className="admin-store-card">
        <h2>STORE DETAILS</h2>
        <div className="admin-store-detail-row"><span>Address</span><strong>{store.address}</strong></div>
        <div className="admin-store-detail-row"><span>Contact number</span><strong>{store.contactNumber}</strong></div>
        <div className="admin-store-detail-row"><span>Email</span><strong>{store.email}</strong></div>
        <div className="admin-store-detail-row"><span>Logo</span><strong>{store.logoFilename || 'No logo'}</strong></div>
      </section>

      <section className="admin-store-card admin-store-operations">
        <h2>OPERATIONS</h2>
        <button type="button" className="admin-store-operation-row" onClick={() => navigate('/admin/settings/store/hours')}>
          <span className="admin-store-operation-copy">
            <strong>Operating hours</strong>
            <small>Set your store&apos;s business hours</small>
            <span>{store.businessHoursLabel}</span>
          </span>
          <Icon name="chevron-right" size={15} color="#94A3B8" />
        </button>
        <button type="button" className="admin-store-operation-row admin-store-payment-row" onClick={() => navigate('/admin/settings/store/payment')}>
          <span className="admin-store-operation-copy">
            <strong>Payment methods</strong>
            <small>Manage accepted payments</small>
            <span className="admin-store-payment-badges">
              {store.paymentMethods.map((method) => <span key={method}>{method}</span>)}
            </span>
          </span>
          <Icon name="chevron-right" size={15} color="#94A3B8" />
        </button>
      </section>
    </div>
  )
}
