
import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import StatusBar from '../components/StatusBar.jsx'
import BottomNav from '../components/BottomNav.jsx'

const timeline = [
  { title: 'Received', desc: 'Order received · 1:42 PM', state: 'done' },
  { title: 'Preparing', desc: 'Refill is being prepared · 2:05 PM', state: 'done' },
  { title: 'Out for delivery', desc: 'Rider is on the way', state: 'current' },
  { title: 'Delivered', desc: 'Pending', state: 'todo' },
]

function Marker({ style, label, icon, big }) {
  return (
    <div className="marker" style={style}>
      <div className={`marker-dot${big ? ' big' : ''}`}>
        <Icon name={icon} size={big ? 18 : 14} color="#fff" />
      </div>
      <div className="marker-label">{label}</div>
    </div>
  )
}

export default function DeliveryStatus() {
  const navigate = useNavigate()
  const mapRef = useRef(null)

  return (
    <div className="screen with-nav">
      <StatusBar />

      <div className="ds-header">
        <div className="ds-header-left">
          <button
            className="back-btn"
            onClick={() => navigate('/home')}
            aria-label="Back"
          >
            <Icon name="arrow-left" size={18} color="#0b6e99" />
          </button>
          <span className="ds-title">Delivery Status</span>
        </div>
        <span className="ds-badge">On the way</span>
      </div>

      <div className="ds-body">
        <div className="ds-order">
          <span className="muted13">Order Number</span>
          <span className="ds-order-no">#ORD-2024-08471</span>
        </div>

        <div className="eta-card">
          <div className="eta-icon">
            <Icon name="clock" size={24} color="#0b6e99" />
          </div>
          <div>
            <div className="muted12">Expected Delivery</div>
            <div className="eta-time">Today, 3:30 PM</div>
            <div className="eta-away">Estimated 45 min away</div>
          </div>
        </div>

        <h2 className="section-title">Order progress</h2>

        <div className="progress-card">
          {timeline.map((t, i) => (
            <div key={t.title} className="tl-row">
              <div className="tl-rail">
                <div className={`tl-dot ${t.state}`}>
                  {t.state === 'done' && (
                    <Icon name="check" size={16} color="#fff" strokeWidth={3} />
                  )}
                  {t.state === 'current' && <span className="tl-inner" />}
                </div>

                {i < timeline.length - 1 && (
                  <div className={`tl-line ${t.state === 'done' ? 'done' : ''}`} />
                )}
              </div>

              <div className={`tl-text ${t.state}`}>
                <div className="tl-title">{t.title}</div>
                <div className="tl-desc">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="info-banner">
          <div className="info-icon">
            <Icon name="info" size={20} color="#fff" />
          </div>
          <div>
            <div className="info-title">Track your delivery</div>
            <div className="info-sub">
              Your rider is 2.3 km away. Real-time tracking is available.
            </div>
          </div>
        </div>

        <h2 className="section-title">Live Tracking</h2>

        <div className="map-card" ref={mapRef}>
          <div className="map-head">
            <div>
              <div className="map-head-title">Rider is on the way</div>
              <div className="muted12">
                Real-time route from restaurant to your door
              </div>
            </div>
            <span className="live-pill">Live</span>
          </div>

          <div className="map-viewport">
            <svg
              className="map-bg"
              viewBox="0 0 350 220"
              preserveAspectRatio="none"
            >
              <rect width="350" height="220" fill="#eaf1f4" />
              <path
                d="M200 0 C 230 40, 300 40, 350 70 L350 0 Z"
                fill="#c7dcea"
              />
              <path
                d="M0 160 C 60 150, 90 200, 150 220 L0 220 Z"
                fill="#c7dcea"
              />

              <g stroke="#fff" strokeWidth="5" fill="none" opacity=".9">
                <path d="M0 60 L350 100" />
                <path d="M40 0 L90 220" />
                <path d="M160 0 L230 220" />
                <path d="M0 140 L350 170" />
              </g>

              <rect
                x="42"
                y="34"
                width="266"
                height="152"
                rx="12"
                fill="none"
                stroke="#e5e7eb"
              />

              <polyline
                points="74,74 250,74 250,92 96,92 96,110 118,110 118,128 140,128 140,146 162,146 162,164 184,164 184,182 206,182 206,200 228,200 228,218 250,218"
                fill="none"
                stroke="#0b6e99"
                strokeWidth="4"
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity=".0"
              />

              <polyline
                points="76,76 250,76 250,94 98,94 98,112 120,112 120,130 142,130 142,148 164,148 164,166 186,166 186,184 208,184 208,202 230,202"
                fill="none"
                stroke="#0b6e99"
                strokeWidth="4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>

            <Marker
              style={{ left: 56, top: 54 }}
              label="Pickup"
              icon="map-pin"
            />

            <Marker
              style={{ left: 264, top: 118 }}
              label="Delivery"
              icon="map-pin"
            />

            <Marker
              style={{ left: 176, top: 92 }}
              label="Rider"
              icon="bike"
              big
            />

            <div className="rider-card">
              <div className="rider-row">
                <div className="rider-avatar">
                  <Icon name="user" size={16} color="#0b6e99" />
                </div>

                <div>
                  <div className="rider-name">Alex Rivera</div>
                  <div className="muted11">Rider</div>
                </div>
              </div>

              <div className="rider-divider" />

              <div className="rider-stats">
                <div>
                  <div className="muted11">ETA</div>
                  <div className="rider-stat">3:30 PM</div>
                </div>

                <div>
                  <div className="muted11">Distance</div>
                  <div className="rider-stat">2.3 km</div>
                </div>
              </div>
            </div>
          </div>

          <div className="map-foot">
            <div>
              <div className="map-foot-title">Track Rider</div>
              <div className="muted12">Follow the route in real time</div>
            </div>

            <button
              className="live-btn"
              onClick={() =>
                mapRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                })
              }
            >
              Live Tracking
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
