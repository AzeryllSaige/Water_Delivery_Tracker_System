import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'

<<<<<<< HEAD
const savedTheme = localStorage.getItem('rider_dark_mode')
if (savedTheme === 'true') {
  document.documentElement.dataset.theme = 'dark'
} else {
  document.documentElement.dataset.theme = 'light'
}

=======
>>>>>>> ef23007e8884ce5b3faa9593bbcbdb75b55c45e7
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
