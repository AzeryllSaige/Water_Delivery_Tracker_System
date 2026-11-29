import StatusBar from './StatusBar.jsx'

export default function PhoneFrame({ children }) {
  return (
    <div className="stage">
      <div className="phone">
        <StatusBar />
        {children}
      </div>
    </div>
  )
}
