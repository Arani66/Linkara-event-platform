import React from 'react'
import logo from '../assets/new_linkara_logo.png'

interface LandingProps {
  onLogin: () => void
  onSignup: () => void
}

export default function Landing({ onLogin, onSignup }: LandingProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
      <div style={{ marginBottom: '40px' }}>
        <img src={logo} alt="Linkara Logo" style={{ height: '80px', width: 'auto' }} />
      </div>
      <div className="landing-hero">
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '2.6rem', margin: 0 }} className="brand-gradient">Welcome to Linkara</h1>
          <p style={{ color: '#475569', marginTop: 12, fontSize: '1.1rem' }}>Connect, Collaborate, and Grow Your Community.</p>

          <div className="hero-ctas">
            <button className="btn btn-green" onClick={onLogin}>Login</button>
            <button className="btn btn-ghost" onClick={onSignup}>Sign Up</button>
          </div>
        </div>

        <div style={{ width: 420 }}>
          <div className="hero-panel" style={{ background: 'linear-gradient(135deg,#ecfccb,#bbf7d0)', boxShadow: '0 8px 30px rgba(2,6,23,0.06)' }}>
            <h3 style={{ margin: '0 0 6px 0' }}>Discover local events</h3>
            <p style={{ margin: 0, color: '#475569' }}>Find people and causes that matter to you and start contributing today.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
