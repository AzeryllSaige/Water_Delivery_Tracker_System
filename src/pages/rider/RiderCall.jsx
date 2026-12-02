import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import Icon from '../../components/Icon.jsx'

export default function RiderCall() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [muted, setMuted] = useState(false)
  const [speaker, setSpeaker] = useState(false)
  const [keypad, setKeypad] = useState(false)
  const [dialedDigits, setDialedDigits] = useState('')

  const customerName = orderId === '1026' ? 'Clerick S.' : 'Ivan L.'

  return (
    <div className="screen call-screen">
      <StatusBar />
      <main className="call-content">
        <p className="call-order-info">Order #{orderId} · Customer</p>
        <div className="call-avatar-rings">
          <div className="call-avatar-inner">
            <Icon name="phone" size={34} color="#083b55" />
          </div>
        </div>
        <h1 className="customer-name">{customerName}</h1>
        <p className="customer-status">Calling...</p>
        <div className="call-controls">
          <button type="button" className={`call-control${muted ? ' selected' : ''}`} onClick={() => setMuted(!muted)} aria-pressed={muted}>
            <span><Icon name="mic" size={20} color="#ffffff" /></span>
            <small>Mute</small>
          </button>
          <button type="button" className={`call-control${speaker ? ' selected' : ''}`} onClick={() => setSpeaker(!speaker)} aria-pressed={speaker}>
            <span><Icon name="volume" size={20} color="#ffffff" /></span>
            <small>Speaker</small>
          </button>
          <button type="button" className={`call-control${keypad ? ' selected' : ''}`} onClick={() => setKeypad(!keypad)} aria-pressed={keypad}>
            <span className="keypad-icon">⠿</span>
            <small>Keypad</small>
          </button>
        </div>
        {keypad && (
          <div className="call-keypad" aria-label="Phone keypad">
            {'123456789*0#'.split('').map((digit) => (
              <button
                type="button"
                key={digit}
                aria-label={`Dial ${digit}`}
                onClick={() => setDialedDigits((current) => current + digit)}
              >
                {digit}
              </button>
            ))}
          </div>
        )}
        {dialedDigits && <p className="call-dialed-number" aria-live="polite">{dialedDigits}</p>}
        <button
          type="button"
          className="end-call-button"
          onClick={() => navigate(`/rider/navigate/${orderId}`)}
          aria-label="End call"
        >
          <Icon name="phone" size={22} color="#ffffff" />
        </button>
        <span className="end-call-label">End call</span>
      </main>
    </div>
  )
}