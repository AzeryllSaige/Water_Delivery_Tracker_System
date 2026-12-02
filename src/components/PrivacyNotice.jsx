import Modal from './Modal.jsx'

export default function PrivacyNotice({ onClose }) {
  return (
    <Modal
      icon="info"
      title="Privacy Notice"
      buttonLabel="I understand"
      onClose={onClose}
      overlayClassName="privacy-notice-overlay"
      cardClassName="privacy-notice-modal"
    >
      <p className="privacy-notice-copy">
        AquaTrack collects only your name, email, delivery address and order details to process
        your water refill orders. Your password is stored in encrypted form. Your data is used only
        for deliveries and account support, and is handled in line with the Data Privacy Act of 2012
        (RA 10173). You may ask us to correct or delete your data at any time.
      </p>
    </Modal>
  )
}
