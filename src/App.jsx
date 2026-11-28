import { Routes, Route, Navigate } from 'react-router-dom'
import PhoneFrame from './components/PhoneFrame.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import SessionTimeout from './components/SessionTimeout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Home from './pages/Home.jsx'
import DeliveryStatus from './pages/DeliveryStatus.jsx'
import Placeholder from './pages/Placeholder.jsx'

const customerOnly = (el) => <ProtectedRoute roles={['customer']}>{el}</ProtectedRoute>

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

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <SessionTimeout />
    </PhoneFrame>
  )
}
