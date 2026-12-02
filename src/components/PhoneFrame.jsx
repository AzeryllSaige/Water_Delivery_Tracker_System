export default function PhoneFrame({ children, className = '' }) {
  return (
    <div className={`phone-frame${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  )
}