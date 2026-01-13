import React, { useState } from 'react'
import logo from '../assets/new_linkara_logo.png'

interface LandingProps {
  onLogin: () => void
  onSignup: (role: Role) => void
}

type Role = 'user' | 'community_admin' | 'sponsor'

export default function Landing({ onLogin, onSignup }: LandingProps) {
  const [showRoleModal, setShowRoleModal] = useState(false)

  const handleSignupClick = () => {
    setShowRoleModal(true)
  }

  const handleRoleSelect = (role: Role) => {
    setShowRoleModal(false)
    onSignup(role)
  }

  return (
    <>
      <div className="landing-container">
        <div className="landing-header">
          <img src={logo} alt="Linkara Logo" className="landing-logo" />
        </div>
        
        <div className="landing-content">
          <div className="landing-left">
            <h1 className="landing-title">
              <span className="landing-title-welcome">Welcome</span>{' '}
              <span className="landing-title-to">to Linkara</span>
            </h1>
            <p className="landing-subtitle">Connect, Collaborate, and Grow Your Community.</p>
            
            <div className="landing-buttons">
              <button className="btn-landing-login" onClick={onLogin}>Login</button>
              <button className="btn-landing-signup" onClick={handleSignupClick}>Sign Up</button>
            </div>
          </div>
          
          <div className="landing-right">
            <div className="landing-info-box">
              <h3 className="landing-info-title">Discover local events</h3>
              <p className="landing-info-text">Find people and causes that matter to you and start contributing today.</p>
            </div>
          </div>
        </div>
      </div>

      {showRoleModal && (
        <div className="role-modal-overlay" onClick={() => setShowRoleModal(false)}>
          <div className="role-modal" onClick={(e) => e.stopPropagation()}>
            <img src={logo} alt="Linkara Logo" className="role-modal-logo" />
            <h2 className="role-modal-title">Choose who you want to sign in as</h2>
            
            <div className="role-options-grid">
              <button className="role-option-card" onClick={() => handleRoleSelect('user')}>
                <div className="role-icon role-icon-user">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div className="role-option-text">
                  <div className="role-option-name">User</div>
                  <div className="role-option-desc">Big thinking and Volunteering</div>
                </div>
              </button>
              
              <button className="role-option-card" onClick={() => handleRoleSelect('community_admin')}>
                <div className="role-icon role-icon-club">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div className="role-option-text">
                  <div className="role-option-name">Club/Society</div>
                  <div className="role-option-desc">Creating communities</div>
                </div>
              </button>
              
              <button className="role-option-card" onClick={() => handleRoleSelect('sponsor')}>
                <div className="role-icon role-icon-sponsor">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
                    <polyline points="7.5 19.79 7.5 14.6 3 12" />
                    <polyline points="21 12 16.5 14.6 16.5 19.79" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div className="role-option-text">
                  <div className="role-option-name">Sponsor</div>
                  <div className="role-option-desc">Sponsoring events</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
