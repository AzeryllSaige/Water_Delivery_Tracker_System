export default function StatusBar() {
  return (
    <div className="status-bar">
      <span>9:41</span>
      <div className="status-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="#0f172a"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
        <svg width="18" height="13" viewBox="0 0 24 18" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round"><path d="M2 6.5a14 14 0 0 1 20 0"/><path d="M6 10.8a8 8 0 0 1 12 0"/><circle cx="12" cy="15" r="1.4" fill="#0f172a" stroke="none"/></svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke="#0f172a" opacity=".4"/><rect x="2" y="2" width="18" height="8" rx="2" fill="#0f172a"/><rect x="23" y="4" width="1.6" height="4" rx=".8" fill="#0f172a" opacity=".5"/></svg>
      </div>
    </div>
  )
}
