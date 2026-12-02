import { useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Default map center: Marcquel Water Refilling Station
const DEFAULT_CENTER = [9.890858593965895, 123.6066302370702]

// Customer location marker
const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:32px">📍</div>',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
})

// Handles clicks on the map
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect([
        event.latlng.lat,
        event.latlng.lng,
      ])
    },
  })

  return null
}

// Main component
export default function LocationPicker({
  value,
  onChange,
}) {
  const [mapCenter] = useState(DEFAULT_CENTER)

  return (
    <div
      style={{
        marginTop: 12,
        border: '1px solid #dbeafe',
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: 12,
          background: '#eff6ff',
          color: '#1e40af',
          fontSize: 14,
        }}
      >
        📍 Tap or click the map to pin your exact delivery location.
      </div>

      <div style={{ height: 300, width: '100%' }}>
        <MapContainer
          center={value || mapCenter}
          zoom={15}
          scrollWheelZoom
          style={{
            height: '100%',
            width: '100%',
          }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          <MapClickHandler onLocationSelect={onChange} />

          {value && (
            <Marker position={value} icon={pinIcon}>
              <Popup>
                Your delivery location
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {value ? (
        <div
          style={{
            padding: 12,
            background: '#f0fdf4',
            color: '#166534',
            fontSize: 13,
          }}
        >
          ✅ Location selected!
          <br />
          <strong>Latitude:</strong> {value[0]}
          <br />
          <strong>Longitude:</strong> {value[1]}
        </div>
      ) : (
        <div
          style={{
            padding: 12,
            fontSize: 13,
            color: '#64748b',
          }}
        >
          No location selected yet.
        </div>
      )}
    </div>
  )
}