import 'leaflet/dist/leaflet.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'

const savedTheme =
  localStorage.getItem('aquatrack_dark_mode') ??
  localStorage.getItem('rider_dark_mode')

if (savedTheme === 'true') {
  document.documentElement.dataset.theme = 'dark'
  document.body.classList.toggle('dark-mode', true)
} else {
  document.documentElement.dataset.theme = 'light'
  document.body.classList.toggle('dark-mode', false)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)