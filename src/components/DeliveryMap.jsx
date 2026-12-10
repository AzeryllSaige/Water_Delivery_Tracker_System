
import { useEffect, useMemo, useState } from 'react'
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
import * as api from '../services/api.js'

// =====================================
// STATION LOCATION
// =====================================

const STATION = [9.890858593965895, 123.6066302370702]
const STATION_NAME = 'Marcquel Water Refilling Station'
const STATION_ADDRESS = '259 Humabad St, Langtad, Argao, Cebu'

// =====================================
// MAP MARKER ICONS
// =====================================

const createIcon = (emoji, className) =>
  L.divIcon({
    className: `aquatrack-map-marker ${className}`,
    html: `<div style="
      width:40px;
      height:40px;
      display:flex;
      align-items:center;
      justify-content:center;
      background:white;
      border:2px solid #1687e8;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,.25);
      font-size:22px;
    ">${emoji}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  })

const stationIcon = createIcon('🏪', 'station-marker')
const customerIcon = createIcon('📍', 'customer-marker')
const riderIcon = createIcon('🛵', 'rider-marker')

// =====================================
// HELPERS
// =====================================

const getCoordinates = (location) => {
  if (!location) return null

  const latitude = Number(
    location.latitude ??
    location.Latitude ??
    location.lat
  )

  const longitude = Number(
    location.longitude ??
    location.Longitude ??
    location.lng ??
    location.lon
  )

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null
  }

  return [latitude, longitude]
}

const normalizeStatus = (status) =>
  String(status ?? '').toLowerCase().replaceAll('_', ' ').trim()

// =====================================
// MAP MOVEMENT
// =====================================

function PanToRider({ position }) {
  const map = useMap()

  useEffect(() => {
    if (position) {
      map.panTo(position, { animate: true, duration: 0.8 })
    }
  }, [position, map])

  return null
}

// =====================================
// DELIVERY MAP
// =====================================

export default function DeliveryMap({
  address,
  latitude,
  longitude,
  orderId,
  status,
  riderLocation: riderLocationProp,
  isRider = false,
}) {
  const [riderLocation, setRiderLocation] = useState(null)
  const [route, setRoute] = useState([])
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)

  const normalizedStatus = normalizeStatus(status)
  const isOutForDelivery = normalizedStatus === 'out for delivery'

  const customerPosition = useMemo(() => {
    return getCoordinates({ latitude, longitude })
  }, [latitude, longitude])

  const currentRiderLocation = useMemo(() => {
    if (isRider) {
      return getCoordinates(riderLocationProp)
    }

    return getCoordinates(riderLocation)
  }, [isRider, riderLocationProp, riderLocation])

  // =====================================
  // CUSTOMER: LOAD AND SUBSCRIBE TO RIDER
  // =====================================

  useEffect(() => {
    if (isRider || !orderId) return undefined

    let active = true
    let connection = null

    const loadTracking = async () => {
      if (
        normalizedStatus !== 'out for delivery' &&
        normalizedStatus !== 'delivered' &&
        normalizedStatus !== 'completed'
      ) {
        setRiderLocation(null)
        return
      }

      try {
        const result = await api.getRiderLocation(orderId)

        if (active) {
          setRiderLocation(result?.data ?? result)
        }
      } catch {
        // No location has been recorded yet. This is expected initially.
      }

      if (!active || !isOutForDelivery) return

      try {
        connection = await api.createRiderTrackingConnection(
          orderId,
          (location) => {
            if (active) setRiderLocation(location)
          }
        )
      } catch (error) {
        console.warn('Unable to connect to live rider tracking:', error)
      }
    }

    loadTracking()

    return () => {
      active = false

      if (connection) {
        connection.stop().catch(() => {})
      }
    }
  }, [orderId, normalizedStatus, isOutForDelivery, isRider])

  // =====================================
  // LOAD ROAD ROUTE
  // =====================================

  useEffect(() => {
    if (!customerPosition) {
      setRoute([])
      setRouteInfo(null)
      return undefined
    }

    let active = true

    const loadRoute = async () => {
      setRouteLoading(true)

      try {
        const start = `${STATION[1]},${STATION[0]}`
        const end = `${customerPosition[1]},${customerPosition[0]}`

        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`
        )

        if (!response.ok) {
          throw new Error('Unable to load delivery route.')
        }

        const data = await response.json()
        const selectedRoute = data.routes?.[0]

        if (!selectedRoute) {
          throw new Error('No route found.')
        }

        if (active) {
          setRoute(
            selectedRoute.geometry.coordinates.map(([lng, lat]) => [
              lat,
              lng,
            ])
          )

          setRouteInfo({
            distance: (selectedRoute.distance / 1000).toFixed(1),
            duration: Math.ceil(selectedRoute.duration / 60),
          })
        }
      } catch (error) {
        console.warn('Delivery route error:', error)

        if (active) {
          setRoute([])
          setRouteInfo(null)
        }
      } finally {
        if (active) setRouteLoading(false)
      }
    }

    loadRoute()

    return () => {
      active = false
    }
  }, [customerPosition])

  const mapCenter =
    currentRiderLocation ||
    customerPosition ||
    STATION

  const trackingMessage = (() => {
    if (isRider) return 'Your current GPS location'
    if (currentRiderLocation && isOutForDelivery) return 'Live rider location'
    if (currentRiderLocation) return 'Last known rider location'
    if (isOutForDelivery) return 'Waiting for rider GPS location...'
    if (normalizedStatus === 'delivered' || normalizedStatus === 'completed') {
      return 'Rider location is unavailable.'
    }
    return 'Rider tracking will appear when the order is out for delivery.'
  })()

  return (
    <div className="delivery-map-container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 10,
          flexWrap: 'wrap',
        }}
      >
        <strong>Delivery Location</strong>

        {routeInfo && (
          <span style={{ fontSize: 12, color: '#64748b' }}>
            {routeInfo.distance} km · {routeInfo.duration} min from station
          </span>
        )}
      </div>

      <div
        style={{
          height: 300,
          width: '100%',
          overflow: 'hidden',
          borderRadius: 12,
          position: 'relative',
        }}
      >
        <MapContainer
          center={mapCenter}
          zoom={14}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={STATION} icon={stationIcon}>
            <Popup>
              <strong>{STATION_NAME}</strong>
              <br />
              {STATION_ADDRESS}
            </Popup>
          </Marker>

          {customerPosition && (
            <Marker position={customerPosition} icon={customerIcon}>
              <Popup>
                <strong>Customer Destination</strong>
                <br />
                {address || 'Delivery address'}
              </Popup>
            </Marker>
          )}

          {route.length > 0 && (
            <Polyline
              positions={route}
              pathOptions={{
                color: '#1687e8',
                weight: 5,
                opacity: 0.8,
              }}
            />
          )}

          {currentRiderLocation && (
            <>
              <Marker
                position={currentRiderLocation}
                icon={riderIcon}
                zIndexOffset={1000}
              >
                <Popup>
                  <strong>{isRider ? 'Your Location' : 'Rider Location'}</strong>
                  <br />
                  {riderLocation?.updatedAt || riderLocation?.UpdatedAt
                    ? `Updated: ${new Date(
                        riderLocation.updatedAt ?? riderLocation.UpdatedAt
                      ).toLocaleTimeString()}`
                    : 'Latest available GPS position'}
                </Popup>
              </Marker>

              <PanToRider position={currentRiderLocation} />
            </>
          )}
        </MapContainer>
      </div>

      <div
        style={{
          marginTop: 10,
          fontSize: 13,
          color: currentRiderLocation ? '#16803c' : '#64748b',
        }}
      >
        {currentRiderLocation ? '● ' : ''}
        {trackingMessage}
      </div>

      {routeLoading && (
        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
          Loading road route...
        </div>
      )}

      {!customerPosition && (
        <div style={{ fontSize: 12, color: '#dc2626', marginTop: 6 }}>
          Customer delivery coordinates are not available for this order.
        </div>
      )}
    </div>
  )
}
