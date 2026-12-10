
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  paymentMethodOptions,
  useAdminStore,
} from '../context/AdminStoreContext.jsx'
import {
  getPaymentSettings,
  updatePaymentSettings,
} from '../services/api.js'
import { backendFileUrl } from '../config.js'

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

  const [gCashAccountName, setGCashAccountName] = useState('')
  const [gCashMobileNumber, setGCashMobileNumber] = useState('')
  const [savedQrPath, setSavedQrPath] = useState('')
  const [selectedQr, setSelectedQr] = useState(null)
  const [qrPreview, setQrPreview] = useState('')

  const [loadingGCash, setLoadingGCash] = useState(true)
  const [savingGCash, setSavingGCash] = useState(false)
  const [savingMethods, setSavingMethods] = useState(false)

  const [gcashError, setGCashError] = useState('')
  const [gcashSuccess, setGCashSuccess] = useState('')
  const [methodError, setMethodError] = useState('')

  const showSaved = saveFeedback?.screen === 'payment-settings'

  // KEEP DRAFT SYNCHRONIZED WITH SETTINGS LOADED FROM THE BACKEND
  useEffect(() => {
    setDraft({
      enabledMethods: { ...paymentSettings.enabledMethods },
      confirmationMode: paymentSettings.confirmationMode,
      cashOnDelivery: paymentSettings.cashOnDelivery,
    })
  }, [paymentSettings])

  // LOAD GCASH ACCOUNT SETTINGS
  useEffect(() => {
    let isMounted = true

    async function loadGCashSettings() {
      try {
        const settings = await getPaymentSettings()

        if (!isMounted || !settings) return

        const data = settings.settings || settings

        setGCashAccountName(
          data.gCashAccountName ?? data.GCashAccountName ?? ''
        )

        setGCashMobileNumber(
          data.gCashMobileNumber ?? data.GCashMobileNumber ?? ''
        )

        setSavedQrPath(
          data.qrCodeImagePath ?? data.QrCodeImagePath ?? ''
        )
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

  // QR IMAGE PREVIEW
  useEffect(() => {
    if (!selectedQr) {
      setQrPreview('')
      return
    }

    const previewUrl = URL.createObjectURL(selectedQr)
    setQrPreview(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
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

  // SAVE PAYMENT AVAILABILITY TO BACKEND
  const handleSavePaymentMethods = async () => {
    setMethodError('')
    clearSaveFeedback()
    setSavingMethods(true)

    try {
      await savePaymentSettings(draft)
    } catch (error) {
      setMethodError(
        error.message || 'Failed to save payment method settings.'
      )
    } finally {
      setSavingMethods(false)
    }
  }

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

  // SAVE GCASH ACCOUNT DETAILS AND QR CODE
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

      setGCashAccountName(
        settings.gCashAccountName ||
        settings.GCashAccountName ||
        gCashAccountName
      )

      setGCashMobileNumber(
        settings.gCashMobileNumber ||
        settings.GCashMobileNumber ||
        gCashMobileNumber
      )

      setSavedQrPath(
        settings.qrCodeImagePath ||
        settings.QrCodeImagePath ||
        savedQrPath
      )

      setSelectedQr(null)
      setGCashSuccess('GCash payment settings saved successfully!')
    } catch (error) {
      setGCashError(
        error.message || 'Failed to save GCash settings.'
      )
    } finally {
      setSavingGCash(false)
    }
  }

  const savedQrUrl = backendFileUrl(savedQrPath)
  const displayedQr = qrPreview || savedQrUrl

  return (
    <div className="screen with-nav admin-screen admin-store-screen admin-payment-settings-screen">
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
      <section
        className="admin-payment-method-list"
        aria-label="Payment methods"
      >
        {paymentMethodOptions.map((method) => {
          const enabled = Boolean(draft.enabledMethods[method.id])

          return (
            <article
              className="admin-payment-method-card"
              key={method.id}
            >
              <span className="admin-payment-method-icon">
                <Icon name={method.icon} size={20} />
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
                disabled={savingMethods}
                onClick={() => updateMethod(method.id, !enabled)}
              >
                <span />
              </button>
            </article>
          )
        })}
      </section>

      {/* CASH ON DELIVERY */}
      <section className="admin-cash-delivery-card">
        <div className="admin-cash-delivery-main">
          <span className="admin-payment-method-icon" aria-hidden="true">
            <Icon name="wallet" size={20} />
          </span>
          <span className="admin-cash-delivery-copy">
            <strong>Cash on Delivery</strong>
            <small>Allow customers to pay when their order arrives.</small>
          </span>
        </div>

        <button
          type="button"
          className={`admin-payment-toggle${draft.cashOnDelivery ? ' active' : ''}`}
          role="switch"
          aria-checked={draft.cashOnDelivery}
          aria-label={`${draft.cashOnDelivery ? 'Disable' : 'Enable'} Cash on Delivery`}
          disabled={savingMethods}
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

      {methodError && (
        <div className="admin-gcash-error" role="alert">
          {methodError}
        </div>
      )}

      <button
        type="button"
        className="admin-account-primary-btn admin-payment-save-btn"
        onClick={handleSavePaymentMethods}
        disabled={savingMethods}
      >
        {savingMethods
          ? 'Saving Payment Methods...'
          : 'Save Payment Method Changes'}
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

            <h2 id="payment-settings-saved-title">
              Saved Changes
            </h2>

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
          <span className="admin-payment-method-icon" aria-hidden="true">
            <Icon name="credit-card" size={20} />
          </span>
          <div className="admin-gcash-settings-copy">
            <h2>GCash Account Settings</h2>
            <p>
              Configure the GCash account customers will use to pay for their orders.
            </p>
          </div>
        </div>

        {loadingGCash ? (
          <p className="admin-gcash-message">
            Loading GCash settings...
          </p>
        ) : (
          <form onSubmit={handleSaveGCash}>
            <div className="admin-gcash-form-group">
              <label htmlFor="gcash-account-name">
                GCash Account Name
              </label>

              <input
                id="gcash-account-name"
                type="text"
                placeholder="Enter account name"
                value={gCashAccountName}
                onChange={(event) =>
                  setGCashAccountName(event.target.value)
                }
              />
            </div>

            <div className="admin-gcash-form-group">
              <label htmlFor="gcash-mobile-number">
                GCash Mobile Number
              </label>

              <input
                id="gcash-mobile-number"
                type="tel"
                placeholder="09XXXXXXXXX"
                value={gCashMobileNumber}
                onChange={(event) =>
                  setGCashMobileNumber(event.target.value)
                }
              />
            </div>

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
                    <Icon
                      name="image"
                      size={35}
                      color="#94A3B8"
                    />
                    <p>No QR code uploaded yet.</p>
                  </div>
                )}

                <label
                  htmlFor="gcash-qr-upload"
                  className="admin-gcash-upload-button"
                >
                  <Icon name="upload" size={17} />
                  {selectedQr
                    ? 'Change QR Image'
                    : 'Upload QR Image'}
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

            {gcashError && (
              <div className="admin-gcash-error" role="alert">
                {gcashError}
              </div>
            )}

            {gcashSuccess && (
              <div className="admin-gcash-success" role="status">
                {gcashSuccess}
              </div>
            )}

            <button
              type="submit"
              className="admin-account-primary-btn admin-gcash-save-btn"
              disabled={savingGCash}
            >
              {savingGCash
                ? 'Saving...'
                : 'Save GCash Settings'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
