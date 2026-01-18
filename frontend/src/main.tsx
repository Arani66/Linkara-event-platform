import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
// import SponsorDashboard from './pages/SponsorDashboard'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element not found')
}

createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <div style={{ width: "100vw", height: "100vh" }}>
        <App />
        {/* <SponsorDashboard /> */}
      </div>
    </BrowserRouter>
  </React.StrictMode>
)
