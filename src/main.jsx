
import 'leaflet/dist/leaflet.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { I18nProvider } from './i18n.jsx'
import './index.css'

// Restore the saved AquaTrack or Rider theme before rendering React.
const savedTheme =
  localStorage.getItem('aquatrack_dark_mode') ??
  localStorage.getItem('rider_dark_mode')

const isDarkMode = savedTheme === 'true'

// Apply theme globally.
document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light'
document.body.classList.toggle('dark-mode', isDarkMode)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </I18nProvider>
    </BrowserRouter>
  </React.StrictMode>
)
