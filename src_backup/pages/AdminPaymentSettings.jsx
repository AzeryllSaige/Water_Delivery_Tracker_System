import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { paymentMethodOptions, useAdminStore } from '../context/AdminStoreContext.jsx'

export default function AdminPaymentSettings() {
  const navigate = useNavigate()
  const { paymentSettings, savePaymentSettings, saveFeedback, clearSaveFeedback } = useAdminStore()
  const [draft, setDraft] = useState(() => ({
    enabledMethods: { ...paymentSettings.enabledMethods },
    confirmationMode: paymentSettings.confirmationMode,
    cashOnDelivery: paymentSettings.cashOnDelivery,
  }))
  const showSaved = saveFeedback?.screen === 'payment-settings'

  const updateMethod = (methodId, enabled) => {
    setDraft((current) => ({
      ...current,
      enabledMethods: { ...current.enabledMethods, [methodId]: enabled },
    }))
  }

  const handleSave = () => savePaymentSettings(draft)

  return (
    <div className="screen with-nav admin-screen admin-store-screen admin-payment-settings-screen">
      <header className="admin-page-header">
        <button className="admin-back-btn" onClick={() => navigate('/admin/settings/store')} aria-label="Back to Store Settings">
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>
        <h1>Payment Settings</h1>
      </header>

      <section className="admin-payment-method-list" aria-label="Payment methods">
        {paymentMethodOptions.map((method) => {
          const enabled = Boolean(draft.enabledMethods[method.id])
          return (
            <article className="admin-payment-method-card" key={method.id}>
              <span className="admin-payment-method-icon">
                {method.icon === 'wallet'
                  ? <Icon name="wallet" size={20} />
                  : method.icon}
              </span>
              <span className="admin-payment-method-copy">
                <strong>{method.label}</strong>
                <small>{method.description}</small>
              </span>
              <button
                type="button"
                className={`admin-payment-toggle${enabled ? ' active' : ''}`}
                role="switch"
                aria-checked={enabled}
                aria-label={`${enabled ? 'Disable' : 'Enable'} ${method.label}`}
                onClick={() => updateMethod(method.id, !enabled)}
              >
                <span />
              </button>
            </article>
          )
        })}
      </section>

      <section className="admin-payment-confirmation-card">
        <h2>Payment Confirmation</h2>
        <div role="radiogroup" aria-label="Payment confirmation mode">
          <button
            type="button"
            className={`admin-payment-radio-option${draft.confirmationMode === 'automatic' ? ' selected' : ''}`}
            role="radio"
            aria-checked={draft.confirmationMode === 'automatic'}
            onClick={() => setDraft((current) => ({ ...current, confirmationMode: 'automatic' }))}
          >
            <span className="admin-payment-radio"><span /></span>
            Automatically confirm payments
          </button>
          <button
            type="button"
            className={`admin-payment-radio-option${draft.confirmationMode === 'manual' ? ' selected' : ''}`}
            role="radio"
            aria-checked={draft.confirmationMode === 'manual'}
            onClick={() => setDraft((current) => ({ ...current, confirmationMode: 'manual' }))}
          >
            <span className="admin-payment-radio"><span /></span>
            Require manual confirmation
          </button>
        </div>
      </section>

      <section className="admin-cash-delivery-card">
        <span className="admin-cash-delivery-copy">
          <strong>Cash on Delivery</strong>
          <small>Allow customers to pay when their order arrives.</small>
        </span>
        <button
          type="button"
          className={`admin-payment-toggle${draft.cashOnDelivery ? ' active' : ''}`}
          role="switch"
          aria-checked={draft.cashOnDelivery}
          aria-label={`${draft.cashOnDelivery ? 'Disable' : 'Enable'} Cash on Delivery`}
          onClick={() => setDraft((current) => ({ ...current, cashOnDelivery: !current.cashOnDelivery }))}
        >
          <span />
        </button>
      </section>

      <button type="button" className="admin-account-primary-btn admin-payment-save-btn" onClick={handleSave}>Save changes</button>

      {showSaved && (
        <div className="admin-account-modal-overlay">
          <section className="admin-account-modal admin-store-saved-modal" role="dialog" aria-modal="true" aria-labelledby="payment-settings-saved-title">
            <span className="admin-store-saved-icon"><Icon name="check" size={23} color="#FFFFFF" /></span>
            <h2 id="payment-settings-saved-title">Saved Changes</h2>
            <button type="button" className="admin-account-primary-btn" onClick={clearSaveFeedback}>Done</button>
          </section>
        </div>
      )}
    </div>
  )
}
