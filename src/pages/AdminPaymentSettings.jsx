
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { paymentMethodOptions, useAdminStore } from '../context/AdminStoreContext.jsx'
import {
  getPaymentSettings,
  updatePaymentSettings,
} from '../services/api.js'

const BACKEND_URL = 'http://localhost:5181'

export default function AdminPaymentSettings() {
  const navigate = useNavigate()

  const {
    paymentSettings,
    savePaymentSettings,
    saveFeedback,
    clearSaveFeedback,
  } = useAdminStore()

  const [draft, setDraft] = useState(() => ({
    enabledMethods: { ...paymentSettings.enabledMethods },
    confirmationMode: paymentSettings.confirmationMode,
    cashOnDelivery: paymentSettings.cashOnDelivery,
  }))

  // GCash settings
  const [gCashAccountName, setGCashAccountName] = useState('')
  const [gCashMobileNumber, setGCashMobileNumber] = useState('')
  const [savedQrPath, setSavedQrPath] = useState('')
  const [selectedQr, setSelectedQr] = useState(null)
  const [qrPreview, setQrPreview] = useState('')
  const [loadingGCash, setLoadingGCash] = useState(true)
  const [savingGCash, setSavingGCash] = useState(false)
  const [gcashError, setGCashError] = useState('')
  const [gcashSuccess, setGCashSuccess] = useState('')

  const showSaved = saveFeedback?.screen === 'payment-settings'

  // Load saved GCash settings from backend
  useEffect(() => {
    let isMounted = true

    async function loadGCashSettings() {
      try {
        const settings = await getPaymentSettings()

        if (!isMounted || !settings) {
          return
        }

        setGCashAccountName(settings.gCashAccountName || '')
        setGCashMobileNumber(settings.gCashMobileNumber || '')
        setSavedQrPath(settings.qrCodeImagePath || '')
      } catch (error) {
        if (isMounted) {
          setGCashError(error.message)
        }
      } finally {
        if (isMounted) {
          setLoadingGCash(false)
        }
      }
    }

    loadGCashSettings()

    return () => {
      isMounted = false
    }
  }, [])

  // Preview selected QR image
  useEffect(() => {
    if (!selectedQr) {
      setQrPreview('')
      return
    }

    const previewUrl = URL.createObjectURL(selectedQr)

    setQrPreview(previewUrl)

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [selectedQr])

  const updateMethod = (methodId, enabled) => {
    setDraft((current) => ({
      ...current,
      enabledMethods: {
        ...current.enabledMethods,
        [methodId]: enabled,
      },
    }))
  }

  const handleSavePaymentMethods = () => {
    savePaymentSettings(draft)
  }

  // Select QR image
  const handleQrChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    setGCashError('')
    setGCashSuccess('')

    if (!file.type.startsWith('image/')) {
      setGCashError('Please select a valid image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setGCashError('QR image must not exceed 5MB.')
      event.target.value = ''
      return
    }

    setSelectedQr(file)
  }

  // Save GCash details and QR code to backend
  const handleSaveGCash = async (event) => {
    event.preventDefault()

    setGCashError('')
    setGCashSuccess('')

    if (!gCashAccountName.trim()) {
      setGCashError('Please enter the GCash account name.')
      return
    }

    if (!gCashMobileNumber.trim()) {
      setGCashError('Please enter the GCash mobile number.')
      return
    }

    setSavingGCash(true)

    try {
      const response = await updatePaymentSettings({
        gCashAccountName: gCashAccountName.trim(),
        gCashMobileNumber: gCashMobileNumber.trim(),
        qrCode: selectedQr,
      })

      const settings = response.settings || response

      setGCashAccountName(settings.gCashAccountName || gCashAccountName)
      setGCashMobileNumber(settings.gCashMobileNumber || gCashMobileNumber)
      setSavedQrPath(settings.qrCodeImagePath || savedQrPath)
      setSelectedQr(null)

      setGCashSuccess('GCash payment settings saved successfully!')
    } catch (error) {
      setGCashError(error.message || 'Failed to save GCash settings.')
    } finally {
      setSavingGCash(false)
    }
  }

  const savedQrUrl = savedQrPath
    ? `${BACKEND_URL}${savedQrPath.startsWith('/') ? '' : '/'}${savedQrPath}`
    : ''

  const displayedQr = qrPreview || savedQrUrl

  return (
    <div className="screen with-nav admin-screen admin-store-screen admin-payment-settings-screen">

      {/* HEADER */}
      <header className="admin-page-header">
        <button
          className="admin-back-btn"
          onClick={() => navigate('/admin/settings')}
          aria-label="Back to Admin Settings"
        >
          <Icon name="arrow-left" size={19} color="#0B6E99" />
        </button>

        <h1>Payment Settings</h1>
      </header>

      {/* PAYMENT METHODS */}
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

      {/* PAYMENT CONFIRMATION */}
      <section className="admin-payment-confirmation-card">
        <h2>Payment Confirmation</h2>

        <div role="radiogroup" aria-label="Payment confirmation mode">
          <button
            type="button"
            className={`admin-payment-radio-option${draft.confirmationMode === 'automatic' ? ' selected' : ''}`}
            role="radio"
            aria-checked={draft.confirmationMode === 'automatic'}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                confirmationMode: 'automatic',
              }))
            }
          >
            <span className="admin-payment-radio"><span /></span>
            Automatically confirm payments
          </button>

          <button
            type="button"
            className={`admin-payment-radio-option${draft.confirmationMode === 'manual' ? ' selected' : ''}`}
            role="radio"
            aria-checked={draft.confirmationMode === 'manual'}
            onClick={() =>
              setDraft((current) => ({
                ...current,
                confirmationMode: 'manual',
              }))
            }
          >
            <span className="admin-payment-radio"><span /></span>
            Require manual confirmation
          </button>
        </div>
      </section>

      {/* CASH ON DELIVERY */}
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
          onClick={() =>
            setDraft((current) => ({
              ...current,
              cashOnDelivery: !current.cashOnDelivery,
            }))
          }
        >
          <span />
        </button>
      </section>

      {/* SAVE EXISTING PAYMENT METHOD SETTINGS */}
      <button
        type="button"
        className="admin-account-primary-btn admin-payment-save-btn"
        onClick={handleSavePaymentMethods}
      >
        Save Payment Method Changes
      </button>

      {showSaved && (
        <div className="admin-account-modal-overlay">
          <section
            className="admin-account-modal admin-store-saved-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-settings-saved-title"
          >
            <span className="admin-store-saved-icon">
              <Icon name="check" size={23} color="#FFFFFF" />
            </span>

            <h2 id="payment-settings-saved-title">Saved Changes</h2>

            <button
              type="button"
              className="admin-account-primary-btn"
              onClick={clearSaveFeedback}
            >
              Done
            </button>
          </section>
        </div>
      )}

      {/* GCASH ACCOUNT SETTINGS */}
      <section className="admin-gcash-settings-card">

        <div className="admin-gcash-settings-header">
          <h2>GCash Account Settings</h2>
          <p>
            Configure the GCash account customers will use to pay for their orders.
          </p>
        </div>

        {loadingGCash ? (
          <p className="admin-gcash-message">Loading GCash settings...</p>
        ) : (
          <form onSubmit={handleSaveGCash}>

            {/* ACCOUNT NAME */}
            <div className="admin-gcash-form-group">
              <label htmlFor="gcash-account-name">
                GCash Account Name
              </label>

              <input
                id="gcash-account-name"
                type="text"
                placeholder="Enter account name"
                value={gCashAccountName}
                onChange={(event) => setGCashAccountName(event.target.value)}
              />
            </div>

            {/* MOBILE NUMBER */}
            <div className="admin-gcash-form-group">
              <label htmlFor="gcash-mobile-number">
                GCash Mobile Number
              </label>

              <input
                id="gcash-mobile-number"
                type="tel"
                placeholder="09XXXXXXXXX"
                value={gCashMobileNumber}
                onChange={(event) => setGCashMobileNumber(event.target.value)}
              />
            </div>

            {/* QR CODE UPLOAD */}
            <div className="admin-gcash-form-group">
              <label>GCash QR Code</label>

              <div className="admin-gcash-qr-upload">
                {displayedQr ? (
                  <div className="admin-gcash-qr-preview">
                    <img
                      src={displayedQr}
                      alt="GCash QR Code Preview"
                    />
                  </div>
                ) : (
                  <div className="admin-gcash-qr-empty">
                    <Icon name="image" size={35} color="#94A3B8" />
                    <p>No QR code uploaded yet.</p>
                  </div>
                )}

                <label
                  htmlFor="gcash-qr-upload"
                  className="admin-gcash-upload-button"
                >
                  <Icon name="upload" size={17} />
                  {selectedQr ? 'Change QR Image' : 'Upload QR Image'}
                </label>

                <input
                  id="gcash-qr-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleQrChange}
                />

                <small>
                  PNG, JPG, or WEBP. Maximum file size: 5MB.
                </small>

                {selectedQr && (
                  <p className="admin-gcash-selected-file">
                    Selected: {selectedQr.name}
                  </p>
                )}
              </div>
            </div>

            {/* ERROR */}
            {gcashError && (
              <div className="admin-gcash-error" role="alert">
                {gcashError}
              </div>
            )}

            {/* SUCCESS */}
            {gcashSuccess && (
              <div className="admin-gcash-success" role="status">
                {gcashSuccess}
              </div>
            )}

            {/* SAVE */}
            <button
              type="submit"
              className="admin-account-primary-btn admin-gcash-save-btn"
              disabled={savingGCash}
            >
              {savingGCash ? 'Saving...' : 'Save GCash Settings'}
            </button>

          </form>
        )}
      </section>

    </div>
  )
}
