import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const initialUsers = [
  { id: 'maria-rider', name: 'Maria Santos', email: 'maria@email.com', phone: '09XX XXX XXXX', role: 'Rider', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'She' },
  { id: 'carlos-rider', name: 'Carlos Reyes', email: 'carlos@email.com', phone: '09XX XXX XXXX', role: 'Rider', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'He' },
  { id: 'ana-rider', name: 'Ana Lopez', email: 'ana@gmail.com', phone: '09XX XXX XXXX', role: 'Rider', dateJoined: 'June 10, 2026', licenseNumber: 'araf33233', licensePlate: '4N4 - L0P3Z', status: 'Active', pronoun: 'She' },
  { id: 'pedro-rider', name: 'Pedro Garcia', email: 'pedro@email.com', phone: '09XX XXX XXXX', role: 'Rider', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'He' },
  { id: 'maria-customer', name: 'Maria Santos', email: 'maria@email.com', phone: '09XX XXX XXXX', role: 'Customer', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'She' },
  { id: 'maria-admin', name: 'Maria Santos', email: 'maria@email.com', phone: '09XX XXX XXXX', role: 'Administrator', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'She' },
  { id: 'carlos-admin', name: 'Carlos Reyes', email: 'carlos@email.com', phone: '09XX XXX XXXX', role: 'Administrator', dateJoined: 'Jan 12, 2026', status: 'Active', pronoun: 'He' },
  { id: 'ana-lopezz-disabled', name: 'Ana Lopezz', email: 'ana.disabled@email.com', phone: '09XX XXX XXXX', role: 'Rider', dateJoined: 'Jan 12, 2026', status: 'Disabled', pronoun: 'She' },
  { id: 'maria-admin-disabled', name: 'Maria Santos', email: 'maria.admin.disabled@email.com', phone: '09XX XXX XXXX', role: 'Administrator', dateJoined: 'Jan 12, 2026', status: 'Disabled', pronoun: 'She' },
  { id: 'maria-customer-disabled', name: 'Maria Santos', email: 'maria.customer.disabled@email.com', phone: '09XX XXX XXXX', role: 'Customer', dateJoined: 'Jan 12, 2026', status: 'Disabled', pronoun: 'She' },
]

const AdminUsersContext = createContext(null)
let nextManagedUserId = 1

export function AdminUsersProvider({ children }) {
  const [users, setUsers] = useState(initialUsers)
  const [lastDisabledUserId, setLastDisabledUserId] = useState('maria-customer-disabled')

  const updateUser = useCallback((userId, changes) => {
    setUsers((currentUsers) => currentUsers.map((user) => (
      user.id === userId ? { ...user, ...changes } : user
    )))
  }, [])

  const updateUserStatus = useCallback((userId, status) => {
    setUsers((currentUsers) => currentUsers.map((user) => (
      user.id === userId ? { ...user, status: status === 'Inactive' ? 'Disabled' : status } : user
    )))
    if (status === 'Disabled' || status === 'Inactive') setLastDisabledUserId(userId)
    else setLastDisabledUserId((currentId) => currentId === userId ? null : currentId)
  }, [])

  const addManagedUser = useCallback((details) => {
    const role = details.role || 'Administrator'
    const user = {
      ...details,
      id: `${role.toLowerCase()}-${Date.now()}-${nextManagedUserId++}`,
      role,
      dateJoined: details.dateJoined || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      status: details.status === 'Inactive' || details.status === 'Disabled' ? 'Disabled' : 'Active',
      pronoun: details.pronoun || 'They',
    }
    setUsers((currentUsers) => [...currentUsers, user])
    if (user.status === 'Disabled') setLastDisabledUserId(user.id)
    return user
  }, [])

  const addAdmin = useCallback((details) => addManagedUser({ ...details, role: 'Administrator' }), [addManagedUser])
  const addRider = useCallback((details) => addManagedUser({ ...details, role: 'Rider' }), [addManagedUser])

  const value = useMemo(() => ({
    users,
    addAdmin,
    addRider,
    updateUser,
    updateUserStatus,
    lastDisabledUserId,
  }), [users, addAdmin, addRider, updateUser, updateUserStatus, lastDisabledUserId])

  return <AdminUsersContext.Provider value={value}>{children}</AdminUsersContext.Provider>
}

export function useAdminUsers() {
  const context = useContext(AdminUsersContext)
  if (!context) throw new Error('useAdminUsers must be used within AdminUsersProvider.')
  return context
}
