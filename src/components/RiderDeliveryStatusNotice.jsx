import Icon from './Icon.jsx'

export default function RiderDeliveryStatusNotice({
  title,
  message,
  complete = false,
}) {
  return (
    <div className="rider-delivery-status-notice">
      <span className="rider-delivery-status-icon" aria-hidden="true">
        <Icon name={complete ? 'check-circle' : 'clock'} size={20} />
      </span>
      <span className="rider-delivery-status-copy">
        <strong>{title}</strong>
        <span>{message}</span>
      </span>
    </div>
  )
}
