const statusClass = (status) => status.toLowerCase().replaceAll(' ', '-')

export default function AdminOrderStatusBadge({ status }) {
  return <span className={`admin-status-badge admin-status-${statusClass(status)}`}>{status}</span>
}
