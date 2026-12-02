import { Link, useParams, useNavigate } from 'react-router-dom'
import StatusBar from '../../components/StatusBar.jsx'
import mapPreview from '../../assets/rider-map/map-preview.png'
import riderPin from '../../assets/rider-map/rider-pin.svg'
import destinationPin from '../../assets/rider-map/destination-pin.svg'
import routeSegment1 from '../../assets/rider-map/route-segment1.svg'
import routeSegment2 from '../../assets/rider-map/route-segment2.svg'
import routeSegment3 from '../../assets/rider-map/route-segment3.svg'
import routeGlow1 from '../../assets/rider-map/route-glow1.svg'
import routeGlow2 from '../../assets/rider-map/route-glow2.svg'
import routeGlow3 from '../../assets/rider-map/route-glow3.svg'
import chevronLeftIcon from '../../assets/rider-map/chevron-left.svg'
import messageIcon from '../../assets/rider-map/message-square.svg'
import phoneIcon from '../../assets/rider-map/phone.svg'

export default function RiderNavigate() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  // Sample order data - in real app would come from API
  const order = {
    id: orderId,
    customer: 'Ivan Lingo',
    phone: '+63 917 123 4567',
    pickup: 'Store - 123 Makati Ave',
    dropoff: 'Customer - 456 Ortigas Ave',
    status: 'Out for delivery',
    items: '2 × 10 Gal water bottles',
    eta: '10 min',
    rating: 4.8
  }

  const handleMarkDelivered = () => {
    navigate(`/rider/mark-delivered/${orderId}`)
  }

  return (
    <div className="screen navigate-screen">
      <StatusBar />
      <header className="navigate-header">
        <Link to="/rider/orders" className="back-btn">
          <img src={chevronLeftIcon} alt="" />
        </Link>
        <h1 className="navigate-title">Navigation</h1>
        <div className="header-actions">
          <Link to={`/rider/message/${orderId}`} className="action-link">
            <img src={messageIcon} alt="Message" />
          </Link>
          <Link to={`/rider/call/${orderId}`} className="action-link">
            <img src={phoneIcon} alt="Call" />
          </Link>
        </div>
      </header>
      <main className="navigation-map">
        <img
          src={mapPreview}
          alt="Route map"
          className="route-map-image"
        />
        <div className="navigation-route" aria-hidden="true">
          <img className="route-glow navigate-glow-1" src={routeGlow1} alt="" />
          <img className="route-glow navigate-glow-2" src={routeGlow2} alt="" />
          <img className="route-glow navigate-glow-3" src={routeGlow3} alt="" />
          <img className="route-line-segment navigate-segment-1" src={routeSegment1} alt="" />
          <img className="route-line-segment navigate-segment-2" src={routeSegment2} alt="" />
          <img className="route-line-segment navigate-segment-3" src={routeSegment3} alt="" />
        </div>
        <img className="map-rider-pin" src={riderPin} alt="" />
        <img className="map-destination-pin" src={destinationPin} alt="" />
        <section className="navigation-card" aria-label="Current delivery">
          <div className="navigation-card-top">
            <div className="navigation-location">
              <strong>{order.customer}</strong>
              <span>Juan Luna St., Purok 9, Talisay City</span>
            </div>
            <div className="navigation-eta">
              <strong>{order.eta}</strong>
              <span>ETA</span>
            </div>
          </div>
          <button className="btn-navigate" onClick={handleMarkDelivered}>
            Mark delivered
          </button>
        </section>
      </main>
    </div>
  )
}