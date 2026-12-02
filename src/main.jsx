import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import 'leaflet/dist/leaflet.css'
import './index.css'

const savedTheme = localStorage.getItem('rider_dark_mode')
const darkModeEnabled = savedTheme === 'true'
document.documentElement.dataset.theme = darkModeEnabled ? 'dark' : 'light'
document.body.classList.toggle('dark-mode', darkModeEnabled)
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
