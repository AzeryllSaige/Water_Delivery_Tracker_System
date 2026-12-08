/**
 * Buttons that open the customer's pinned location in an external
 * navigation app (turn-by-turn directions for the rider).
 * Falls back to an address search when the order has no saved pin.
 */
function hasPin(latitude, longitude) {
  return (
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude))
  )
}

export function googleMapsUrl({ latitude, longitude, address }) {
  if (hasPin(latitude, longitude)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${Number(latitude)},${Number(longitude)}&travelmode=driving`
  }

  if (address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  }

  return ''
}

export function wazeUrl({ latitude, longitude }) {
  return hasPin(latitude, longitude)
    ? `https://waze.com/ul?ll=${Number(latitude)},${Number(longitude)}&navigate=yes`
    : ''
}

export default function MapDirections({ latitude, longitude, address }) {
  const google = googleMapsUrl({ latitude, longitude, address })
  const waze = wazeUrl({ latitude, longitude })

  if (!google) {
    return (
      <p style={{ fontSize: 13, color: '#92400e', margin: '8px 0' }}>
        No delivery pin or address is available for directions.
      </p>
    )
  }

  const linkStyle = {
    flex: 1,
    textAlign: 'center',
    padding: '12px 10px',
    borderRadius: 10,
    fontWeight: 600,
    fontSize: 14,
    textDecoration: 'none',
    background: '#0b7aad',
    color: '#ffffff',
  }

  return (
    <div style={{ display: 'flex', gap: 10, margin: '10px 0' }}>
      <a href={google} target="_blank" rel="noopener noreferrer" style={linkStyle}>
        Open in Google Maps
      </a>

      {waze && (
        <a
          href={waze}
          target="_blank"
          rel="noopener noreferrer"
          style={{ ...linkStyle, background: '#33ccff', color: '#083b55' }}
        >
          Open in Waze
        </a>
      )}
    </div>
  )
}
