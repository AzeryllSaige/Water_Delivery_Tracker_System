import Icon from './Icon.jsx'

export default function AuthCardLogo() {
  return (
    <div className="reg-logo">
      <Icon name="droplet" size={20} color="#4d5259" />
      <div>
        <div className="reg-logo-name">AquaTrack</div>
        <div className="reg-logo-tag">Water refill made simple</div>
      </div>
    </div>
  )
}
