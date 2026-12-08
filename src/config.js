/**
 * Central place for backend URLs.
 *
 * Set VITE_API_BASE_URL or VITE_API_URL in your .env file, for example:
 *   VITE_API_BASE_URL=http://localhost:5181/api
 *
 * Everything else (image URLs, QR codes, logos) is derived from it so the
 * address only has to be changed in one place when you deploy.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5181/api'
).replace(/\/+$/, '')

// "http://localhost:5181/api" -> "http://localhost:5181"
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api$/i, '')

/** Turn a backend file path (e.g. "/uploads/qr.png") into a full URL. */
export function backendFileUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

/** Mock/demo accounts are only allowed while running `npm run dev`. */
export const ALLOW_DEMO_MODE =
  import.meta.env.DEV && import.meta.env.VITE_DEMO_AUTH !== 'false'
