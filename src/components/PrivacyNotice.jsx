import Modal from './Modal.jsx'

export default function PrivacyNotice({ onClose }) {
  return (
    <Modal icon="info" title="Privacy Notice" buttonLabel="I understand" onClose={onClose}>
      <p style={{ textAlign: 'left' }}>
        AquaTrack uses your account details, delivery address and order information to support
        your deliveries. This demo stores account data in this browser and is not intended for
        real personal or payment information. In a production service, data handling and security
        are subject to the service's published privacy policy.
      </p>
    </Modal>
  )
}
