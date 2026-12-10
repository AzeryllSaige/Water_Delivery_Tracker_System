
import LocationPicker from '../components/LocationPicker.jsx'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api.js'
import { backendFileUrl } from '../config.js'

export default function NewOrder() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [gallons, setGallons] = useState(14)
  const [gallonsInput, setGallonsInput] = useState('14')
  const [coordinates, setCoordinates] = useState(null)
  const [rawEstimatedTime, setRawEstimatedTime] = useState(0)
  const [orderType, setOrderType] = useState('Delivery')
  const [address, setAddress] = useState('')
  const [addressAutofilled, setAddressAutofilled] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [gcashRef, setGcashRef] = useState('')
  const [submittedAmount, setSubmittedAmount] = useState('')
  const [referenceError, setReferenceError] = useState('')
  const [copyStatus, setCopyStatus] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [gcashSettings, setGcashSettings] = useState(null)
  const [loadingGcashSettings, setLoadingGcashSettings] = useState(true)
  const [gcashSettingsError, setGcashSettingsError] = useState('')

  useEffect(() => {
    if (!user) return

    let active = true
    const identityId =
      user.id ?? user.userId ?? user.customerId ?? 'current'

    async function autofillDeliveryAddress() {
      let savedProfile = null

      try {
        savedProfile = JSON.parse(
          localStorage.getItem(`aquatrack_profile_${identityId}`) || 'null'
        )
      } catch {
        savedProfile = null
      }

      let apiProfile = null

      try {
        apiProfile = await api.getProfile()
      } catch {
        apiProfile = null
      }

      if (!active) return

      const savedAddress =
        savedProfile?.address ||
        [
          savedProfile?.barangay,
          savedProfile?.municipality,
          savedProfile?.province,
          savedProfile?.additionalNotes,
        ].filter(Boolean).join(', ')

      const deliveryAddress =
        savedAddress ||
        apiProfile?.address ||
        user.address ||
        ''

      if (deliveryAddress.trim()) {
        setAddress((current) => current || deliveryAddress)
        setAddressAutofilled(true)
      }
    }

    autofillDeliveryAddress()

    return () => {
      active = false
    }
  }, [user])

  const updateGallons = (value) => {
    const parsedGallons = Number(value)

    if (!Number.isInteger(parsedGallons)) return

    const nextGallons = Math.min(100, Math.max(2, parsedGallons))

    setGallons(nextGallons)
    setGallonsInput(String(nextGallons))
  }

  const handleGallonsInputChange = (event) => {
    const value = event.target.value

    setGallonsInput(value)

    const parsedGallons = Number(value)

    if (
      value !== '' &&
      Number.isInteger(parsedGallons) &&
      parsedGallons >= 2 &&
      parsedGallons <= 100
    ) {
      setGallons(parsedGallons)
    }
  }

  const commitGallonsInput = () => {
    const parsedGallons = Number(gallonsInput)

    const nextGallons =
      gallonsInput !== '' && Number.isInteger(parsedGallons)
        ? Math.min(100, Math.max(2, parsedGallons))
        : gallons

    updateGallons(nextGallons)
  }

  const pricePerGallon = 25
  const deliveryFee = orderType === 'Delivery' ? 30 : 0
  const totalAmount = gallons * pricePerGallon + deliveryFee

  const gcashPaymentAmount =
    submittedAmount.trim() === ''
      ? totalAmount
      : Number(submittedAmount)

  const estimatedDeliveryMinutes =
    20 + Math.max(0, Math.round(Number(rawEstimatedTime) || 0))

  // Reset GCash amount to the full order total whenever the order total changes.
  useEffect(() => {
    setSubmittedAmount(String(totalAmount))
  }, [totalAmount])

  useEffect(() => {
    if (orderType !== 'Delivery' || !coordinates) {
      setRawEstimatedTime(0)
      return undefined
    }

    const station = [9.890858593965895, 123.6066302370702]
    const controller = new AbortController()

    async function loadEstimate() {
      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${station[1]},${station[0]};${coordinates[1]},${coordinates[0]}` +
          `?overview=false`

        const response = await fetch(url, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Route estimate unavailable')
        }

        const data = await response.json()
        const durationSeconds = data?.routes?.[0]?.duration

        if (Number.isFinite(durationSeconds)) {
          setRawEstimatedTime(durationSeconds / 60)
        }
      } catch {
        if (!controller.signal.aborted) {
          setRawEstimatedTime(0)
        }
      }
    }

    loadEstimate()

    return () => controller.abort()
  }, [coordinates, orderType])

  // LOAD GCASH SETTINGS
  useEffect(() => {
    let isMounted = true

    async function loadGcashSettings() {
      try {
        const settings = await api.getPaymentSettings()

        if (!isMounted) return

        setGcashSettings(settings)
      } catch (err) {
        if (isMounted) {
          setGcashSettingsError(
            err.message || 'Failed to load GCash settings.'
          )
        }
      } finally {
        if (isMounted) {
          setLoadingGcashSettings(false)
        }
      }
    }

    loadGcashSettings()

    return () => {
      isMounted = false
    }
  }, [])

  const gcashQrUrl = backendFileUrl(gcashSettings?.qrCodeImagePath)

  const gcashAccountName =
    gcashSettings?.gCashAccountName || ''

  const gcashMobileNumber =
    gcashSettings?.gCashMobileNumber || ''

  // GCash is available unless the backend explicitly disables it.
  const gcashEnabled =
    !loadingGcashSettings &&
    !gcashSettingsError &&
    !!gcashSettings &&
    (
      gcashSettings.gCashEnabled ??
      gcashSettings.GCashEnabled ??
      true
    ) !== false

  // If GCash becomes unavailable, return the selection to Cash.
  useEffect(() => {
    if (!gcashEnabled && paymentMethod === 'GCash') {
      setPaymentMethod('Cash')
      setReferenceError('')
      setCopyStatus('')
      setError('')
    }
  }, [gcashEnabled, paymentMethod])

  // COPY GCASH NUMBER
  const handleCopyNumber = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error(
          'Clipboard access is unavailable in this browser.'
        )
      }

      await navigator.clipboard.writeText(gcashMobileNumber)
      setCopyStatus('Copied!')
    } catch (err) {
      setCopyStatus(
        err instanceof Error
          ? `Could not copy: ${err.message}`
          : 'Could not copy the number.'
      )
    }
  }

  // CREATE ORDER
  const handlePlaceOrder = async () => {
    setError('')
    setReferenceError('')

    if (gallons < 2 || gallons > 100) {
      setError('Order must be between 2 and 100 gallons.')
      return
    }

    if (orderType === 'Delivery' && !address.trim()) {
      setError('Please enter your delivery address.')
      return
    }

    if (orderType === 'Delivery' && !coordinates) {
      setError('Please pin your exact delivery location on the map.')
      return
    }

    if (paymentMethod === 'GCash') {
      if (!gcashEnabled) {
        setError('GCash payments are currently unavailable. Please select Cash.')
        setPaymentMethod('Cash')
        return
      }

      if (loadingGcashSettings) {
        setError('Please wait while GCash settings are loading.')
        return
      }

      if (!gcashSettings) {
        setError(
          'GCash payment is not configured yet. Please select Cash on Delivery.'
        )
        return
      }

      if (!gcashMobileNumber || !gcashAccountName) {
        setError(
          'GCash payment details are incomplete. Please select Cash on Delivery.'
        )
        return
      }

      if (!gcashQrUrl) {
        setError(
          'The GCash QR code has not been uploaded yet. Please select Cash on Delivery.'
        )
        return
      }

      if (!/^\d{13}$/.test(gcashRef)) {
        setReferenceError(
          'Enter a valid 13-digit GCash reference number.'
        )
        return
      }

      if (
        !Number.isFinite(gcashPaymentAmount) ||
        gcashPaymentAmount <= 0 ||
        gcashPaymentAmount > totalAmount
      ) {
        setError(
          `Enter a payment amount greater than ₱0 and not more than ₱${totalAmount.toLocaleString('en-PH')}.`
        )
        return
      }
    }

    setSubmitting(true)

    try {
      const response = await api.createOrder({
        gallons,
        orderType,
        address: orderType === 'Delivery' ? address.trim() : '',
        paymentMethod,

        gCashReferenceNumber:
          paymentMethod === 'GCash' ? gcashRef : null,

        submittedAmount:
          paymentMethod === 'GCash'
            ? gcashPaymentAmount
            : null,

        latitude:
          orderType === 'Delivery'
            ? coordinates?.[0]
            : null,

        longitude:
          orderType === 'Delivery'
            ? coordinates?.[1]
            : null,
      })

      const savedOrder = response.order

      const newOrder = {
        id: savedOrder.orderId,
        orderId: savedOrder.orderId,
        quantity: savedOrder.gallons ?? gallons,
        gallons: savedOrder.gallons ?? gallons,
        totalGallons: savedOrder.gallons ?? gallons,
        totalVolume: `${savedOrder.gallons ?? gallons} Gallons`,
        totalAmount: savedOrder.totalAmount,
        paymentMethod: savedOrder.paymentMethod,
        orderType: savedOrder.orderType,
        address: savedOrder.address,
        paymentStatus: savedOrder.paymentStatus,

        submittedAmount:
          paymentMethod === 'GCash'
            ? gcashPaymentAmount
            : null,

        gcashRef:
          paymentMethod === 'GCash'
            ? gcashRef
            : null,

        date: savedOrder.orderDate,
        status: savedOrder.status,
        rawEstimatedTime,
        estimatedDeliveryMinutes,

        latitude:
          orderType === 'Delivery'
            ? coordinates[0]
            : null,

        longitude:
          orderType === 'Delivery'
            ? coordinates[1]
            : null,
      }

      navigate('/order-success', {
        state: {
          order: newOrder,
          orderId: newOrder.id,
        },
      })
    } catch (err) {
      setError(
        err.message || 'Failed to place order. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="screen with-nav new-order-screen">
      <div className="new-order-content">

        {/* PAGE HEADER */}
        <header className="new-order-heading">
          <span className="new-order-heading-icon" aria-hidden="true">
            <Icon name="cart" size={23} color="#FFFFFF" />
          </span>
          <div className="new-order-heading-copy">
            <h1 className="new-order-title">New Order</h1>
            <p className="new-order-subtitle">
              Choose how many gallons you need.
            </p>
          </div>
        </header>

        <div className="new-order-layout">
          <div className="new-order-primary">

            {/* QUANTITY */}
            <section
              className="order-card quantity-card"
              aria-labelledby="quantity-title"
            >
              <h2 className="order-label" id="quantity-title">
                Refill quantity
              </h2>

              <div className="qty-control">
                <button
                  type="button"
                  className="qty-btn qty-btn-minus"
                  onClick={() => updateGallons(gallons - 1)}
                  disabled={gallons === 2 || submitting}
                  aria-label="Decrease refill quantity"
                >
                  -
                </button>

                <div className="qty-display">
                  <input
                    type="number"
                    min="2"
                    max="100"
                    step="1"
                    value={gallonsInput}
                    onChange={handleGallonsInputChange}
                    onBlur={commitGallonsInput}
                    aria-label="Refill quantity in gallons"
                    disabled={submitting}
                  />
                  <span>gallons</span>
                </div>

                <button
                  type="button"
                  className="qty-btn qty-btn-plus"
                  onClick={() => updateGallons(gallons + 1)}
                  disabled={gallons === 100 || submitting}
                  aria-label="Increase refill quantity"
                >
                  +
                </button>
              </div>

              <input
                type="range"
                min="2"
                max="100"
                step="1"
                value={gallons}
                aria-label="Refill quantity slider"
                onChange={(e) => updateGallons(e.target.value)}
                className="qty-slider"
                disabled={submitting}
              />

              <div className="qty-ticks">
                <span>2</span>
                <span>25</span>
                <span>50</span>
                <span>75</span>
                <span>100</span>
              </div>
            </section>

            {/* PICKUP OR DELIVERY */}
            <section
              className="payment-section"
              aria-labelledby="order-type-title"
            >
              <h2 className="section-title" id="order-type-title">
                Order type
              </h2>

              <div className="payment-options">
                {['Pickup', 'Delivery'].map((type) => {
                  const isSelected = orderType === type

                  return (
                    <button
                      key={type}
                      type="button"
                      className={`payment-option ${
                        isSelected ? 'active' : ''
                      }`}
                      onClick={() => {
                        setOrderType(type)
                        setError('')

                        if (type === 'Pickup') {
                          setCoordinates(null)
                          setAddress('')
                        }
                      }}
                      aria-pressed={isSelected}
                      disabled={submitting}
                    >
                      <span className="payment-left">
                        <Icon
                          name={type === 'Delivery' ? 'truck' : 'droplet'}
                          size={20}
                          color="#0B6E99"
                        />

                        <span>
                          <span className="pay-title">{type}</span>

                          <span className="pay-sub">
                            {type === 'Delivery'
                              ? 'Deliver water to your address'
                              : 'Pick up your order at the station'}
                          </span>
                        </span>
                      </span>

                      <span
                        className={`radio-circle ${
                          isSelected ? 'selected' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )
                })}
              </div>

              {/* DELIVERY ADDRESS AND LOCATION */}
              {orderType === 'Delivery' && (
                <div className="field">
                  <label htmlFor="delivery-address">
                    Delivery address
                  </label>

                  <textarea
                    id="delivery-address"
                    className="reg-input"
                    placeholder="Enter your complete delivery address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    disabled={submitting}
                  />

                  {addressAutofilled && address.trim() && (
                    <p className="delivery-autofill-indicator">
                      <Icon name="check" size={14} color="#0b6e99" />
                      <span>
                        Delivery details autofilled from your profile
                      </span>
                    </p>
                  )}

                  <LocationPicker
                    value={coordinates}
                    onChange={(location) => {
                      setCoordinates(location)
                      setError('')
                    }}
                  />

                  <p
                    style={{
                      marginTop: 8,
                      fontSize: 13,
                      color: '#64748b',
                    }}
                  >
                    Pin your exact location so the rider can find
                    your house more easily.
                  </p>
                </div>
              )}
            </section>

            {/* PAYMENT METHOD */}
            <section
              className="payment-section"
              aria-labelledby="payment-method-title"
            >
              <h2 className="section-title" id="payment-method-title">
                Payment method
              </h2>

              <div className="payment-options">
                {[
                  { label: 'Cash on Delivery', value: 'Cash' },
                  { label: 'GCash', value: 'GCash' },
                ].map((method) => {
                  const isSelected = paymentMethod === method.value
                  const isGcashUnavailable =
                    method.value === 'GCash' && !gcashEnabled

                  return (
                    <div
                      key={method.value}
                      className={`payment-choice-group ${
                        method.value === 'GCash' && isSelected
                          ? 'gcash-selected'
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        className={`payment-option ${
                          isSelected ? 'active' : ''
                        } ${
                          isGcashUnavailable
                            ? 'payment-option-disabled'
                            : ''
                        }`}
                        onClick={() => {
                          if (isGcashUnavailable) return

                          setPaymentMethod(method.value)
                          setReferenceError('')
                          setCopyStatus('')
                          setError('')
                        }}
                        aria-pressed={isSelected}
                        aria-disabled={isGcashUnavailable}
                        disabled={submitting || isGcashUnavailable}
                      >
                        <span className="payment-left">
                          <Icon
                            name={
                              method.value === 'GCash'
                                ? 'wallet'
                                : 'truck'
                            }
                            size={20}
                            color={
                              isGcashUnavailable
                                ? '#9CA3AF'
                                : '#0B6E99'
                            }
                          />

                          <span>
                            <span className="pay-title">
                              {isGcashUnavailable
                                ? 'GCash (Unavailable)'
                                : method.label}
                            </span>

                            <span className="pay-sub">
                              {method.value === 'GCash'
                                ? isGcashUnavailable
                                  ? 'Currently unavailable'
                                  : 'Pay online via your GCash wallet'
                                : 'Pay when your water arrives'}
                            </span>
                          </span>
                        </span>

                        <span
                          className={`radio-circle ${
                            isSelected ? 'selected' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {/* GCASH DETAILS */}
                      {method.value === 'GCash' && isSelected && (
                        <div className="gcash-details">

                          {loadingGcashSettings && (
                            <p className="gcash-steps">
                              Loading GCash payment details...
                            </p>
                          )}

                          {!loadingGcashSettings &&
                            gcashSettingsError && (
                              <p
                                className="gcash-ref-error"
                                role="alert"
                              >
                                {gcashSettingsError}
                              </p>
                            )}

                          {!loadingGcashSettings &&
                            !gcashSettings &&
                            !gcashSettingsError && (
                              <p
                                className="gcash-ref-error"
                                role="alert"
                              >
                                GCash payment has not been configured
                                by the admin yet.
                              </p>
                            )}

                          {!loadingGcashSettings &&
                            gcashSettings && (
                              <>
                                {/* QR CODE */}
                                {gcashQrUrl ? (
                                  <div
                                    className="qr-box"
                                    style={{
                                      padding: 12,
                                      background: '#FFFFFF',
                                      borderRadius: 12,
                                      display: 'flex',
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <img
                                      src={gcashQrUrl}
                                      alt="GCash payment QR code"
                                      style={{
                                        display: 'block',
                                        width: '100%',
                                        maxWidth: 260,
                                        height: 'auto',
                                        objectFit: 'contain',
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <div className="qr-box">
                                    QR code not uploaded
                                  </div>
                                )}

                                {/* ACCOUNT DETAILS */}
                                <div className="gcash-info">
                                  <div>Send payment to</div>

                                  <div className="station-name">
                                    {gcashAccountName ||
                                      'GCash account name unavailable'}
                                  </div>

                                  <div>{gcashMobileNumber}</div>

                                  {gcashMobileNumber && (
                                    <button
                                      type="button"
                                      className="copy-btn"
                                      onClick={handleCopyNumber}
                                      disabled={submitting}
                                    >
                                      {copyStatus === 'Copied!'
                                        ? 'Copied!'
                                        : 'Copy number'}
                                    </button>
                                  )}

                                  {copyStatus && (
                                    <span
                                      className="gcash-copy-status"
                                      role="status"
                                    >
                                      {copyStatus}
                                    </span>
                                  )}
                                </div>

                                {/* ORDER TOTAL */}
                                <div className="amount-row">
                                  <span>Order total</span>

                                  <span className="bold">
                                    ₱{totalAmount.toLocaleString('en-PH')}
                                  </span>
                                </div>

                                {/* AMOUNT TO PAY */}
                                <label
                                  className="gcash-ref-label"
                                  htmlFor="gcash-payment-amount"
                                >
                                  Amount you are paying now (₱)
                                </label>

                                <input
                                  id="gcash-payment-amount"
                                  className="ref-input"
                                  type="number"
                                  min="0.01"
                                  max={totalAmount}
                                  step="0.01"
                                  value={submittedAmount}
                                  onChange={(e) => {
                                    setSubmittedAmount(e.target.value)
                                    setError('')
                                  }}
                                  placeholder={`Maximum ₱${totalAmount}`}
                                  disabled={submitting}
                                />

                                <p className="gcash-steps">
                                  You can pay the full amount or make
                                  a partial payment. Any remaining
                                  balance can be paid later.
                                </p>

                                {/* REFERENCE NUMBER */}
                                <label
                                  className="gcash-ref-label"
                                  htmlFor="gcash-reference"
                                >
                                  GCash reference no.
                                </label>

                                <input
                                  id="gcash-reference"
                                  className="ref-input"
                                  placeholder="13-digit number from your receipt"
                                  value={gcashRef}
                                  maxLength={13}
                                  inputMode="numeric"
                                  pattern="[0-9]{13}"
                                  onChange={(e) => {
                                    setGcashRef(
                                      e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 13)
                                    )

                                    setReferenceError('')
                                  }}
                                  disabled={submitting}
                                />

                                {referenceError && (
                                  <p
                                    className="gcash-ref-error"
                                    role="alert"
                                  >
                                    {referenceError}
                                  </p>
                                )}

                                {/* INSTRUCTIONS */}
                                <p className="gcash-steps">
                                  1. Scan the QR code using GCash
                                  or send payment to the number above.
                                  <br />
                                  2. Send ₱
                                  {Number.isFinite(gcashPaymentAmount)
                                    ? gcashPaymentAmount.toLocaleString('en-PH')
                                    : '0'}
                                  .
                                  <br />
                                  3. Enter the 13-digit reference
                                  number from your receipt.
                                  <br />
                                  4. Place your order and wait for
                                  payment verification.
                                </p>
                              </>
                            )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="new-order-summary">
            <div className="order-card summary-card">
              <h2 className="summary-title">
                Order summary
              </h2>

              <div className="summary-row">
                <span>Water refills</span>
                <span>{gallons}</span>
              </div>

              <div className="summary-row">
                <span>Total volume</span>
                <span>{gallons} gallons</span>
              </div>

              <div className="summary-row">
                <span>Order type</span>
                <span>{orderType}</span>
              </div>

              <div className="summary-row">
                <span>Price per gallon</span>
                <span>₱{pricePerGallon}</span>
              </div>

              {orderType === 'Delivery' && (
                <div className="summary-row">
                  <span>Delivery fee</span>
                  <span>₱{deliveryFee}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Estimated delivery</span>
                <span>
                  {orderType === 'Delivery'
                    ? `${estimatedDeliveryMinutes} mins`
                    : 'Pickup'}
                </span>
              </div>

              <div className="summary-row total-row">
                <span>Total amount</span>
                <span className="total-amount">
                  ₱{totalAmount.toLocaleString('en-PH')}
                </span>
              </div>

              {paymentMethod === 'GCash' && (
                <>
                  <div className="summary-row">
                    <span>Paying now</span>
                    <span>
                      ₱{Number.isFinite(gcashPaymentAmount)
                        ? gcashPaymentAmount.toLocaleString('en-PH')
                        : '0'}
                    </span>
                  </div>

                  <div className="summary-row">
                    <span>Remaining balance</span>
                    <span>
                      ₱{Math.max(
                        0,
                        totalAmount -
                          (Number.isFinite(gcashPaymentAmount)
                            ? gcashPaymentAmount
                            : 0)
                      ).toLocaleString('en-PH')}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* ERROR */}
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {/* PLACE ORDER */}
            <button
              className="place-order-btn"
              onClick={handlePlaceOrder}
              disabled={submitting}
            >
              {submitting
                ? 'Placing order…'
                : 'Place order'}
            </button>
          </aside>
        </div>
      </div>
    </div>
  )
}
