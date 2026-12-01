import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'

const DEFAULT_CENTER = [9.8825, 123.6064]
const PICKUP = [9.8813917, 123.6085598]
const DROPOFF = [9.8802091, 123.605901]
// Conservative local operating bounds from OSM's Argao town result; not an administrative boundary polygon.
const ARGAO_BOUNDS = [[9.8413917, 123.5685598], [9.9213917, 123.6485598]]
const ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving'

function makeMarker(className, label) {
  return L.divIcon({
    className: 'argao-marker-icon',
    html: `<span class="argao-marker ${className}"><span class="sr-only">${label}</span></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

const riderIcon = makeMarker('rider', 'Rider')
const pickupIcon = makeMarker('pickup', 'Pickup')
const dropoffIcon = makeMarker('dropoff', 'Delivery destination')

function distanceBetween(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180
  const latitudeDelta = radians(second[0] - first[0])
  const longitudeDelta = radians(second[1] - first[1])
  const value = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(first[0])) * Math.cos(radians(second[0]))
    * Math.sin(longitudeDelta / 2) ** 2
  return 6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

function isInArgao([latitude, longitude]) {
  return latitude >= ARGAO_BOUNDS[0][0]
    && latitude <= ARGAO_BOUNDS[1][0]
    && longitude >= ARGAO_BOUNDS[0][1]
    && longitude <= ARGAO_BOUNDS[1][1]
}

function MapCamera({ mode, riderPosition, routeCoordinates }) {
  const map = useMap()
  const fittedRoute = useRef(false)

  useEffect(() => {
    if (mode === 'navigate') {
      fittedRoute.current = false
      map.setView(riderPosition, Math.max(map.getZoom(), 15), { animate: true })
      return
    }

    if (routeCoordinates.length && !fittedRoute.current) {
      map.fitBounds(L.latLngBounds(routeCoordinates), { padding: [24, 24], maxZoom: 16 })
      fittedRoute.current = true
    }
  }, [map, mode, riderPosition, routeCoordinates])

  return null
}

export default function ArgaoRouteMap({
  mode = 'preview',
  compact = false,
  deliveryStatus = 'Out for delivery',
  destinationCoordinates = DROPOFF,
}) {
  const [riderPosition, setRiderPosition] = useState(PICKUP)
  const [routeStart, setRouteStart] = useState(PICKUP)
  const [route, setRoute] = useState(null)
  const [routeError, setRouteError] = useState('')
  const [routeLoading, setRouteLoading] = useState(true)
  const [gpsMessage, setGpsMessage] = useState('Using Argao demo location')
  const lastRouteUpdate = useRef(0)
  const routeStartRef = useRef(PICKUP)

  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsMessage('GPS is unavailable; showing Argao demo location')
      return undefined
    }

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const nextPosition = [coords.latitude, coords.longitude]
        if (!isInArgao(nextPosition)) {
          setGpsMessage('Using Argao demo location')
          return
        }

        setGpsMessage('Live GPS location')
        setRiderPosition(nextPosition)

        if (
          mode === 'navigate'
          && distanceBetween(routeStartRef.current, nextPosition) >= 250
          && Date.now() - lastRouteUpdate.current >= 15000
        ) {
          lastRouteUpdate.current = Date.now()
          routeStartRef.current = nextPosition
          setRouteStart(nextPosition)
        }
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'GPS permission denied; showing Argao demo location'
          : error.code === error.POSITION_UNAVAILABLE
            ? 'GPS location unavailable; showing Argao demo location'
            : 'GPS timed out; showing Argao demo location'
        setGpsMessage(message)
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [mode])

  useEffect(() => {
    const controller = new AbortController()
    const [startLatitude, startLongitude] = routeStart
    const [endLatitude, endLongitude] = destinationCoordinates
    const url = `${ROUTE_URL}/${startLongitude},${startLatitude};${endLongitude},${endLatitude}?overview=full&geometries=geojson&steps=false`

    setRouteLoading(true)
    setRouteError('')
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('The routing service is temporarily unavailable.')
        return response.json()
      })
      .then((result) => {
        const selectedRoute = result.routes?.[0]
        if (!selectedRoute?.geometry?.coordinates?.length) {
          throw new Error('No drivable route was found for these Argao locations.')
        }
        const coordinates = selectedRoute.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude])
        if (coordinates.some((position) => !isInArgao(position))) {
          throw new Error('The route extends outside the Argao operating area and was not displayed.')
        }
        setRoute({
          coordinates,
          distanceKm: selectedRoute.distance / 1000,
          durationMinutes: Math.max(1, Math.round(selectedRoute.duration / 60)),
        })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setRoute(null)
          setRouteError(error.message || 'Unable to load the route. Please try again later.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setRouteLoading(false)
      })

    return () => controller.abort()
  }, [destinationCoordinates, routeStart])

  const routeCoordinates = useMemo(() => route?.coordinates || [], [route])

  return (
    <div className={`argao-map ${compact ? 'argao-map-compact' : ''}`}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={15}
        minZoom={13}
        maxZoom={18}
        maxBounds={ARGAO_BOUNDS}
        maxBoundsViscosity={1}
        zoomControl={!compact}
        scrollWheelZoom={!compact}
        className="argao-leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCamera mode={mode} riderPosition={riderPosition} routeCoordinates={routeCoordinates} />
        {routeCoordinates.length > 0 && (
          <Polyline positions={routeCoordinates} pathOptions={{ color: '#087eaa', weight: compact ? 4 : 6, opacity: 0.9 }} />
        )}
        <Marker position={riderPosition} icon={riderIcon} />
        <Marker position={PICKUP} icon={pickupIcon} />
        <Marker position={destinationCoordinates} icon={dropoffIcon} />
      </MapContainer>
      <div className="argao-map-info">
        <div className="argao-map-place">
          <strong>Argao, Cebu</strong>
          <span>{gpsMessage}</span>
        </div>
        <span className="argao-map-status">{deliveryStatus}</span>
      </div>
      <div className="argao-map-metrics" aria-live="polite">
        {routeLoading
          ? <span>Loading road route…</span>
          : routeError
            ? <span role="alert">{routeError}</span>
            : (
              <>
                <strong>{route?.distanceKm.toFixed(1)} km</strong>
                <span>{route?.durationMinutes} min ETA</span>
              </>
            )}
      </div>
    </div>
  )
}
