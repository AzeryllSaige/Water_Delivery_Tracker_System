import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import BottomNav from '../../components/BottomNav.jsx'
import Icon from '../../components/Icon.jsx'
import ArgaoRouteMap from '../../components/ArgaoRouteMap.jsx'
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

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || ActiveOrdersPanel

  useEffect(() => {
    if (!selectedOrder) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedOrder(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedOrder])

  return (
    <div className="screen with-nav rider-panel-screen">
      <StatusBar />

      {/* Title Block */}
      <header className="rider-orders-header">
        <div className="title-column">
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Jobs assigned to you</p>
        </div>
        <Link to="/rider" className="droplet-logo">
          <Icon name="droplet" size={20} color="#0b7aad" />
        </Link>
      </header>

      {/* Filter Segment */}
      <div className="filter-segment">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`filter-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Assigned Jobs List */}
      <main className="orders-content">
        <ActiveComponent onSelectOrder={setSelectedOrder} />
      </main>

      {!selectedOrder && <BottomNav />}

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
            <div className="preview-sheet-toolbar">
              <button
                type="button"
                className="preview-return"
                aria-label="Return to orders"
                onClick={() => setSelectedOrder(null)}
              >
                <Icon name="chevron-left" size={16} color="#0b7aad" />
                <span>Back</span>
              </button>
              <div className="sheet-grabber" />
            </div>
            <div className="preview-kicker">Order details</div>
            <div className="preview-heading">
              <h2 id="order-preview-title">Order #{selectedOrder.id}</h2>
              <span className={`status-badge ${selectedOrder.statusClass}`}>
                {selectedOrder.statusLabel}
              </span>
            </div>
            <strong className="preview-customer">{selectedOrder.customer}</strong>
            <p className="preview-meta">
              {selectedOrder.location} · {selectedOrder.items} · <strong>{selectedOrder.time || selectedOrder.date}</strong>
            </p>
            <div className="preview-map">
              <ArgaoRouteMap
                mode="preview"
                compact
                deliveryStatus={selectedOrder.statusLabel || 'Out for delivery'}
                destinationCoordinates={selectedOrder.destinationCoordinates}
              />
            </div>
            <div className={`preview-actions ${selectedOrder.status !== 'out_for_delivery' ? 'single' : ''}`}>
              <button
                type="button"
                className="preview-navigate"
                onClick={() => navigate(`/rider/navigate/${selectedOrder.id}`)}
              >
                <Icon name="map-pin" size={15} color="#0b7aad" />
                <span>Navigate</span>
              </button>
              {selectedOrder.status === 'out_for_delivery' && (
                <button
                  type="button"
                  className="preview-delivered"
                  onClick={() => navigate(`/rider/mark-delivered/${selectedOrder.id}`)}
                >
                  <Icon name="check" size={15} color="#fff" />
                  <span>Mark delivered</span>
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}