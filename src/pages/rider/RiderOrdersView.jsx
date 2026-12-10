
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import ActiveOrdersPanel from './ActiveOrdersPanel.jsx'
import CompletedOrdersPanel from './CompletedOrdersPanel.jsx'
import AllOrdersPanel from './AllOrdersPanel.jsx'

const tabs = [
  { id: 'active', label: 'Active', component: ActiveOrdersPanel },
  { id: 'completed', label: 'Completed', component: CompletedOrdersPanel },
  { id: 'all', label: 'All', component: AllOrdersPanel },
]

export default function RiderOrdersView() {
  const [activeTab, setActiveTab] = useState('active')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const navigate = useNavigate()

  const ActiveComponent =
    tabs.find((tab) => tab.id === activeTab)?.component ||
    ActiveOrdersPanel

  useEffect(() => {
    if (!selectedOrder) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedOrder(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedOrder])

  const openJobDetails = () => {
    if (!selectedOrder) return

    navigate(`/rider/job-details/${selectedOrder.id}`)
    setSelectedOrder(null)
  }

  const openNavigation = () => {
    if (!selectedOrder) return

    navigate(`/rider/navigate/${selectedOrder.id}`)
    setSelectedOrder(null)
  }

  const openMarkDelivered = () => {
    if (!selectedOrder) return

    navigate(`/rider/mark-delivered/${selectedOrder.id}`)
    setSelectedOrder(null)
  }

  return (
    <div className="screen with-nav rider-orders-screen">
      <StatusBar />

      <header className="rider-orders-header">
        <div className="title-column">
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Jobs assigned to you</p>
        </div>

        <Link to="/rider" className="droplet-logo">
          <Icon name="droplet" size={20} color="#0b7aad" />
        </Link>
      </header>

      <div className="filter-segment">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`filter-tab ${
              activeTab === tab.id ? 'active' : ''
            }`}
            onClick={() => {
              setActiveTab(tab.id)
              setSelectedOrder(null)
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <main className="orders-content">
        <ActiveComponent onSelectOrder={setSelectedOrder} />
      </main>

      <BottomNav />

      {selectedOrder && (
        <div
          className="order-preview-overlay"
          onClick={() => setSelectedOrder(null)}
          role="presentation"
        >
          <section
            className="order-preview-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-preview-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sheet-grabber" />

            <div className="preview-kicker">
              Order details
            </div>

            <div className="preview-heading">
              <h2 id="order-preview-title">
                Order #{selectedOrder.id}
              </h2>

              <span
                className={`status-badge ${selectedOrder.statusClass || ''}`}
              >
                {selectedOrder.statusLabel || selectedOrder.status}
              </span>
            </div>

            <strong className="preview-customer">
              {selectedOrder.customer}
            </strong>

            <p className="preview-meta">
              {selectedOrder.location} · {selectedOrder.items} ·{' '}
              <strong>
                {selectedOrder.time || selectedOrder.date}
              </strong>
            </p>

            {selectedOrder.status === 'delivered' && (
              <div
                style={{
                  padding: '12px',
                  marginTop: '12px',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontSize: '13px',
                }}
              >
                <strong>Awaiting Customer Confirmation</strong>
                <p style={{ margin: '5px 0 0' }}>
                  You reported this delivery as delivered. The order
                  will be completed after the customer confirms receipt.
                </p>
              </div>
            )}

            {selectedOrder.status === 'completed' && (
              <div
                style={{
                  padding: '12px',
                  marginTop: '12px',
                  borderRadius: '10px',
                  background: '#ecfdf5',
                  color: '#047857',
                  fontSize: '13px',
                }}
              >
                <strong>Delivery Completed</strong>
                <p style={{ margin: '5px 0 0' }}>
                  The customer has confirmed receipt of the order.
                </p>
              </div>
            )}

            <div className="preview-actions">
              {selectedOrder.status !== 'completed' &&
                selectedOrder.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="preview-navigate"
                    onClick={openJobDetails}
                  >
                    View Job Details
                  </button>
                )}

              {selectedOrder.status === 'out_for_delivery' && (
                <button
                  type="button"
                  className="preview-delivered"
                  onClick={openMarkDelivered}
                >
                  Mark Delivered
                </button>
              )}

              {(selectedOrder.status === 'out_for_delivery' ||
                selectedOrder.status === 'accepted') && (
                <button
                  type="button"
                  className="preview-navigate"
                  onClick={openNavigation}
                >
                  Navigate
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
