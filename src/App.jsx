import { Routes, Route, Navigate } from 'react-router-dom'
import PhoneFrame from './components/PhoneFrame.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import SessionTimeout from './components/SessionTimeout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Home from './pages/Home.jsx'
import DeliveryStatus from './pages/DeliveryStatus.jsx'
import RiderDashboard from './pages/RiderDashboard.jsx'
import RiderOrdersView from './pages/rider/RiderOrdersView.jsx'
import RiderProfile from './pages/rider/RiderProfile.jsx'
import DeliveryHistory from './pages/rider/DeliveryHistory.jsx'
import RiderApplicationSettings from './pages/rider/RiderApplicationSettings.jsx'
import RiderNotifications from './pages/rider/RiderNotifications.jsx'
import RiderMessage from './pages/rider/RiderMessage.jsx'
import RiderCall from './pages/rider/RiderCall.jsx'
import RiderEditProfile from './pages/rider/RiderEditProfile.jsx'
import RiderJobDetails from './pages/rider/RiderJobDetails.jsx'
import RiderNavigate from './pages/rider/RiderNavigate.jsx'
import RiderMarkDelivered from './pages/rider/RiderMarkDelivered.jsx'
import Placeholder from './pages/Placeholder.jsx'

const customerOnly = (el) => <ProtectedRoute roles={['customer']}>{el}</ProtectedRoute>
const riderOnly = (el) => <ProtectedRoute roles={['rider']}>{el}</ProtectedRoute>

export default function App() {
  return (
    <PhoneFrame>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* customer (protected) */}
        <Route path="/home" element={customerOnly(<Home />)} />
        <Route path="/orders" element={customerOnly(<DeliveryStatus />)} />
        <Route path="/notifications" element={customerOnly(<Placeholder title="Notifications" />)} />
        <Route path="/profile" element={customerOnly(<Placeholder title="Profile" />)} />

        {/* rider (protected) */}
        <Route path="/rider" element={riderOnly(<RiderDashboard />)} />
        <Route path="/rider/orders" element={riderOnly(<RiderOrdersView />)} />
        <Route path="/rider/profile" element={riderOnly(<RiderProfile />)} />
        <Route path="/rider/delivery-history" element={riderOnly(<DeliveryHistory />)} />
        <Route path="/rider/notifications" element={riderOnly(<RiderNotifications />)} />
        <Route path="/rider/settings" element={riderOnly(<RiderApplicationSettings />)} />
        <Route path="/rider/message/:orderId" element={riderOnly(<RiderMessage />)} />
        <Route path="/rider/call/:orderId" element={riderOnly(<RiderCall />)} />
        <Route path="/rider/edit-rider" element={riderOnly(<RiderEditProfile />)} />
        <Route path="/rider/job-details/:orderId" element={riderOnly(<RiderJobDetails />)} />
        <Route path="/rider/navigate/:orderId" element={riderOnly(<RiderNavigate />)} />
        <Route path="/rider/mark-delivered/:orderId" element={riderOnly(<RiderMarkDelivered />)} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <SessionTimeout />
    </PhoneFrame>
  )
}
