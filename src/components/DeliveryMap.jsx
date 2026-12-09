import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// =====================================
// STATION LOCATION
// =====================================

const STATION = [9.890858593965895, 123.6066302370702]

const STATION_NAME = 'Marcquel Water Refilling Station'

const STATION_ADDRESS =
  '259 Humabad St, Langtad, Argao, Cebu'

// =====================================
// CUSTOM MARKERS
// =====================================

const stationIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div style="font-size:30px">🏪</div>',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
})

const customerIcon = L.divIcon({
  className: 'custom-marker',
  html: '<div style="font-size:30px">📍</div>',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
})

// =====================================
// MAP ZOOM
// =====================================

function FitBounds({ locations }) {
  const map = useMap()

  useEffect(() => {
    if (!locations || locations.length === 0) return

    const bounds = L.latLngBounds(locations)

    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 15,
    })
  }, [locations, map])

  return null
}

// =====================================
// DISTANCE CALCULATION
// =====================================

function calculateDistance(start, end) {
  const earthRadius = 6371

  const lat1 = (start[0] * Math.PI) / 180
  const lat2 = (end[0] * Math.PI) / 180

  const latDifference =
    ((end[0] - start[0]) * Math.PI) / 180

  const lonDifference =
    ((end[1] - start[1]) * Math.PI) / 180

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(lonDifference / 2) ** 2

  const c =
    2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return earthRadius * c
}

// =====================================
// ROAD ROUTE
// =====================================

async function getRoadRoute(customer) {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${STATION[1]},${STATION[0]};${customer[1]},${customer[0]}` +
    `?overview=full&geometries=geojson`

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('Route service unavailable')
  }

  const data = await response.json()

  if (!data.routes || data.routes.length === 0) {
    throw new Error('No road route found')
  }

  const road = data.routes[0]

  return {
    points: road.geometry.coordinates.map(([lng, lat]) => [
      lat,
      lng,
    ]),
    distance: road.distance / 1000,
    duration: road.duration / 60,
  }
}

// =====================================
// MAIN COMPONENT
// =====================================

export default function DeliveryMap({
  address,
  latitude,
  longitude,
}) {
  // Validate customer's saved coordinates
  const hasCoordinates =
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) >= -90 &&
    Number(latitude) <= 90 &&
    Number(longitude) >= -180 &&
    Number(longitude) <= 180

  // Convert saved coordinates to Leaflet format
  const CUSTOMER = hasCoordinates
    ? [Number(latitude), Number(longitude)]
    : null

  const [roadRoute, setRoadRoute] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)

  // =====================================
  // DISTANCE
  // =====================================

  const straightDistance = CUSTOMER
    ? calculateDistance(STATION, CUSTOMER)
    : null

  // =====================================
  // LOAD ROAD ROUTE
  // =====================================

  useEffect(() => {
    let cancelled = false

    async function loadRoute() {
      if (!CUSTOMER) {
        setRoadRoute(null)
        setRouteLoading(false)
        return
      }

      setRouteLoading(true)
      setRoadRoute(null)

      try {
        const result = await getRoadRoute(CUSTOMER)

        if (!cancelled) {
          setRoadRoute(result)
        }
      } catch (error) {
        console.error('Failed to load road route:', error)

        if (!cancelled) {
          setRoadRoute(null)
        }
      } finally {
        if (!cancelled) {
          setRouteLoading(false)
        }
      }
    }

    loadRoute()

    return () => {
      cancelled = true
    }
  }, [latitude, longitude])

  // =====================================
  // NO CUSTOMER COORDINATES
  // =====================================

  if (!CUSTOMER) {
    return (
      <div
        style={{
          marginTop: 15,
          padding: 16,
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: 12,
          color: '#92400e',
          fontSize: 14,
        }}
      >
        📍 No saved delivery pin is available for this order.

        <p style={{ marginBottom: 0 }}>
          This order may have been created before the location
          pin feature was added.
        </p>
      </div>
    )
  }

  // =====================================
  // MAP
  // =====================================

  return (
    <div
      style={{
        marginTop: 15,
        border: '1px solid #e5e7eb',
        borderRadius: 14,
        overflow: 'hidden',
        background: '#ffffff',
      }}
    >
      <div style={{ height: 350, width: '100%' }}>
        <MapContainer
          center={CUSTOMER}
          zoom={13}
          style={{
            height: '100%',
            width: '100%',
          }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {/* STATION */}

          <Marker position={STATION} icon={stationIcon}>
            <Popup>
              <strong>{STATION_NAME}</strong>
              <br />
              {STATION_ADDRESS}
            </Popup>
          </Marker>

          {/* ACTUAL CUSTOMER LOCATION FROM DATABASE */}

          <Marker position={CUSTOMER} icon={customerIcon}>
            <Popup>
              <strong>Customer Delivery Location</strong>
              <br />
              {address || 'Pinned customer location'}
              <br />
              <br />
              <strong>Latitude:</strong> {CUSTOMER[0]}
              <br />
              <strong>Longitude:</strong> {CUSTOMER[1]}
            </Popup>
          </Marker>

          {/* ROAD ROUTE */}

          {roadRoute && (
            <Polyline
              positions={roadRoute.points}
              pathOptions={{
                color: '#2563eb',
                weight: 5,
                opacity: 0.85,
              }}
            />
          )}

          {/* FALLBACK STRAIGHT LINE */}

          {!roadRoute && (
            <Polyline
              positions={[STATION, CUSTOMER]}
              pathOptions={{
                color: '#f59e0b',
                weight: 4,
                dashArray: '10, 10',
              }}
            />
          )}

          {/* AUTO ZOOM TO BOTH LOCATIONS */}

          <FitBounds locations={[STATION, CUSTOMER]} />
        </MapContainer>
      </div>

      {/* =====================================
          ROUTE INFORMATION
      ===================================== */}

      <div style={{ padding: 15 }}>
        <h4 style={{ marginTop: 0 }}>
          🗺️ Delivery Route
        </h4>

        <p style={{ fontSize: 13 }}>
          🏪 <strong>From:</strong> {STATION_NAME}
        </p>

        <p style={{ fontSize: 13 }}>
          📍 <strong>To:</strong> {address || 'Customer pinned location'}
        </p>

        <div
          style={{
            padding: 12,
            background: '#eff6ff',
            borderRadius: 10,
            marginTop: 10,
          }}
        >
          <div style={{ fontSize: 13 }}>
            <strong>Approximate straight-line distance:</strong>
          </div>

          <div style={{ fontSize: 18, fontWeight: 'bold' }}>
            {straightDistance.toFixed(2)} km
          </div>
        </div>

        {/* ROAD DISTANCE */}

        {roadRoute && (
          <div
            style={{
              padding: 12,
              background: '#f0fdf4',
              borderRadius: 10,
              marginTop: 10,
            }}
          >
            <div>
              <strong>Road distance:</strong>{' '}
              {roadRoute.distance.toFixed(2)} km
            </div>

            <div>
              <strong>Estimated travel:</strong>{' '}
              {20 + Math.max(0, Math.round(roadRoute.duration))} minutes
            </div>
          </div>
        )}

        {/* LOADING */}

        {routeLoading && (
          <p style={{ fontSize: 13, color: '#64748b' }}>
            ⏳ Checking road route...
          </p>
        )}

        {/* ROUTE UNAVAILABLE */}

        {!routeLoading && !roadRoute && (
          <p
            style={{
              fontSize: 13,
              color: '#92400e',
              background: '#fffbeb',
              padding: 10,
              borderRadius: 8,
            }}
          >
            ⚠️ Road route unavailable. The map still displays
            both locations. The dashed line is a straight line,
            not a road.
          </p>
        )}

        {/* TRACKING NOTICE */}

        <small style={{ color: '#64748b' }}>
          This map shows the customer's saved delivery location
          and estimated route. Live rider GPS tracking is not
          available yet.
        </small>
      </div>
    </div>
  )
}