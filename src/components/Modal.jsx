import Icon from './Icon.jsx'

/** Dim overlay + white card, matching the Figma success pop-ups. */
export default function Modal({
  title,
  children,
  buttonLabel,
  onClose,
  secondaryLabel,
  onSecondary,
  icon = 'check',
  overlayClassName = '',
  cardClassName = '',
}) {
  return (
    <div
      className={`modal-overlay ${overlayClassName}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className={`modal-card ${cardClassName}`.trim()}>
        {icon && (
          <div className="modal-icon"><Icon name={icon} size={32} color="#0b2a3a" strokeWidth={2.5} /></div>
        )}
        <h2 id="modal-title" className="modal-title">{title}</h2>
        <div className="modal-text">{children}</div>
        <button className="modal-btn" onClick={onClose} autoFocus>{buttonLabel}</button>
        {secondaryLabel && <button className="modal-btn-secondary" onClick={onSecondary}>{secondaryLabel}</button>}
      </div>
    </div>
  )
}
