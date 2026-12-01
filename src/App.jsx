import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PhoneFrame from './components/PhoneFrame.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import SessionTimeout from './components/SessionTimeout.jsx'
import BottomNav from './components/BottomNav.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import Home from './pages/Home.jsx'
import DeliveryStatus from './pages/DeliveryStatus.jsx'
import NewOrder from './pages/NewOrder.jsx'
import OrderSuccess from './pages/OrderSuccess.jsx'
import Notifications from './pages/Notifications.jsx'
import Profile from './pages/Profile.jsx'
import ApplicationSettings from './pages/ApplicationSettings.jsx'
import Placeholder from './pages/Placeholder.jsx'
import EditAccount from './pages/EditAccount.jsx'
import ChangePassword from './pages/ChangePassword.jsx'
import Language from './pages/Language.jsx'
import SendFeedback from './pages/SendFeedback.jsx'
import FeedbackCategory from './pages/FeedbackCategory.jsx'
import FeedbackSubmitted from './pages/FeedbackSubmitted.jsx'
import AboutAquaTrack from './pages/AboutAquaTrack.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import AdminOrders from './pages/AdminOrders.jsx'
import AdminOrderDetails from './pages/AdminOrderDetails.jsx'
import AdminCustomers from './pages/AdminCustomers.jsx'
import AdminCustomerDetails from './pages/AdminCustomerDetails.jsx'
import AdminCustomerOrders from './pages/AdminCustomerOrders.jsx'
import AdminSettings from './pages/AdminSettings.jsx'
import AdminAccounts from './pages/AdminAccounts.jsx'
import AdminDisabledAccounts from './pages/AdminDisabledAccounts.jsx'
import AdminUserDetails from './pages/AdminUserDetails.jsx'
import AdminEditAccount from './pages/AdminEditAccount.jsx'
import AdminChangesSaved from './pages/AdminChangesSaved.jsx'
import AdminAddAccount from './pages/AdminAddAccount.jsx'
import AdminAddRider from './pages/AdminAddRider.jsx'
import AdminStoreSettings from './pages/AdminStoreSettings.jsx'
import AdminEditStoreProfile from './pages/AdminEditStoreProfile.jsx'
import AdminOperatingHours from './pages/AdminOperatingHours.jsx'
import AdminPaymentSettings from './pages/AdminPaymentSettings.jsx'
import AdminSecurity from './pages/AdminSecurity.jsx'
import AdminChangePassword from './pages/AdminChangePassword.jsx'
import AdminApplicationSettings from './pages/AdminApplicationSettings.jsx'
import { AdminOrdersProvider } from './context/AdminOrdersContext.jsx'
import { AdminCustomersProvider } from './context/AdminCustomersContext.jsx'
import { AdminUsersProvider } from './context/AdminUsersContext.jsx'
import { AdminStoreProvider } from './context/AdminStoreContext.jsx'
import { useAuth } from './context/AuthContext.jsx'
import RiderDashboard from './pages/RiderDashboard.jsx'
import RiderOrdersView from './pages/rider/RiderOrdersView.jsx'
import RiderJobDetails from './pages/rider/RiderJobDetails.jsx'
import RiderNavigate from './pages/rider/RiderNavigate.jsx'
import RiderMarkDelivered from './pages/rider/RiderMarkDelivered.jsx'
import RiderProfile from './pages/rider/RiderProfile.jsx'
import RiderEditProfile from './pages/rider/RiderEditProfile.jsx'
import RiderApplicationSettings from './pages/rider/RiderApplicationSettings.jsx'
import RiderNotifications from './pages/rider/RiderNotifications.jsx'
import RiderMessage from './pages/rider/RiderMessage.jsx'
import RiderCall from './pages/rider/RiderCall.jsx'
import DeliveryHistory from './pages/rider/DeliveryHistory.jsx'

const customerOnly = (el) => <ProtectedRoute roles={['customer']}>{el}</ProtectedRoute>
const adminOnly = (el) => <ProtectedRoute roles={['admin']}>{el}</ProtectedRoute>
const riderOnly = (el) => <ProtectedRoute roles={['rider']}>{el}</ProtectedRoute>

export default function App() {
  const location = useLocation()
  const { user } = useAuth()
  const isAdminPath = location.pathname === '/admin' || location.pathname.startsWith('/admin/')
  const customerNavPaths = ['/home', '/orders', '/orders/new', '/order-success', '/orders/success', '/notifications', '/profile', '/profile/settings', '/profile/edit', '/profile/language', '/profile/feedback', '/profile/feedback/category', '/profile/feedback/submitted', '/profile/about']
  const showNav = isAdminPath ? user?.role === 'admin' : customerNavPaths.includes(location.pathname)

  return (
    <AdminOrdersProvider>
      <AdminCustomersProvider>
        <AdminUsersProvider>
          <AdminStoreProvider>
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
                <Route path="/orders/new" element={customerOnly(<NewOrder />)} />
                <Route path="/order-success" element={customerOnly(<OrderSuccess />)} />
                <Route path="/notifications" element={customerOnly(<Notifications />)} />
                <Route path="/profile" element={customerOnly(<Profile />)} />
                <Route path="/profile/settings" element={customerOnly(<ApplicationSettings />)} />
                <Route path="/profile/edit" element={customerOnly(<EditAccount />)} />
                <Route path="/profile/password" element={customerOnly(<ChangePassword />)} />
                <Route path="/profile/language" element={customerOnly(<Language />)} />
                <Route path="/profile/feedback" element={customerOnly(<SendFeedback />)} />
                <Route path="/profile/feedback/submitted" element={customerOnly(<FeedbackSubmitted />)} />
                <Route path="/profile/feedback/category" element={customerOnly(<FeedbackCategory />)} />
                <Route path="/profile/about" element={customerOnly(<AboutAquaTrack />)} />

                {/* rider (protected) */}
                <Route path="/rider" element={riderOnly(<RiderDashboard />)} />
                <Route path="/rider/orders" element={riderOnly(<RiderOrdersView />)} />
                <Route path="/rider/job-details/:orderId" element={riderOnly(<RiderJobDetails />)} />
                <Route path="/rider/navigate/:orderId" element={riderOnly(<RiderNavigate />)} />
                <Route path="/rider/mark-delivered/:orderId" element={riderOnly(<RiderMarkDelivered />)} />
                <Route path="/rider/profile" element={riderOnly(<RiderProfile />)} />
                <Route path="/rider/edit-rider" element={riderOnly(<RiderEditProfile />)} />
                <Route path="/rider/profile/edit" element={riderOnly(<RiderEditProfile />)} />
                <Route path="/rider/settings" element={riderOnly(<RiderApplicationSettings />)} />
                <Route path="/rider/notifications" element={riderOnly(<RiderNotifications />)} />
                <Route path="/rider/message/:orderId" element={riderOnly(<RiderMessage />)} />
                <Route path="/rider/call/:orderId" element={riderOnly(<RiderCall />)} />
                <Route path="/rider/history" element={riderOnly(<DeliveryHistory />)} />
                <Route path="/rider/delivery-history" element={riderOnly(<DeliveryHistory />)} />

                {/* admin (protected) */}
                <Route path="/admin" element={adminOnly(<AdminDashboard />)} />
                <Route path="/admin/orders" element={adminOnly(<AdminOrders />)} />
                <Route path="/admin/orders/:orderId" element={adminOnly(<AdminOrderDetails />)} />
                <Route path="/admin/customers" element={adminOnly(<AdminCustomers />)} />
                <Route path="/admin/customers/:customerId" element={adminOnly(<AdminCustomerDetails />)} />
                <Route path="/admin/customers/:customerId/orders" element={adminOnly(<AdminCustomerOrders />)} />
                <Route path="/admin/settings/users" element={adminOnly(<AdminAccounts />)} />
                <Route path="/admin/settings/admins" element={adminOnly(<AdminAccounts mode="admins" />)} />
                <Route path="/admin/settings/riders" element={adminOnly(<AdminAccounts mode="riders" />)} />
                <Route path="/admin/settings/riders/new" element={adminOnly(<AdminAddRider />)} />
                <Route path="/admin/settings/admins/new" element={adminOnly(<AdminAddAccount />)} />
                <Route path="/admin/settings/store" element={adminOnly(<AdminStoreSettings />)} />
                <Route path="/admin/settings/store/edit" element={adminOnly(<AdminEditStoreProfile />)} />
                <Route path="/admin/settings/store/hours" element={adminOnly(<AdminOperatingHours />)} />
                <Route path="/admin/settings/store/payment" element={adminOnly(<AdminPaymentSettings />)} />
                <Route path="/admin/settings/security" element={adminOnly(<AdminSecurity />)} />
                <Route path="/admin/settings/security/password" element={adminOnly(<AdminChangePassword />)} />
                <Route path="/admin/settings/application" element={adminOnly(<AdminApplicationSettings />)} />
                <Route path="/admin/settings/disabled" element={adminOnly(<AdminDisabledAccounts />)} />
                <Route path="/admin/settings/users/:userId/edit" element={adminOnly(<AdminEditAccount />)} />
                <Route path="/admin/settings/changes-saved/:userId" element={adminOnly(<AdminChangesSaved />)} />
                <Route path="/admin/settings/users/:userId" element={adminOnly(<AdminUserDetails />)} />
                <Route path="/admin/settings" element={adminOnly(<AdminSettings />)} />

                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
              {showNav && <BottomNav />}
              <SessionTimeout />
            </PhoneFrame>
          </AdminStoreProvider>
        </AdminUsersProvider>
      </AdminCustomersProvider>
    </AdminOrdersProvider>
  )
}