import React from 'react'

export default function InterestCard({ label, selected, onClick }) {
  return (
    <div onClick={onClick} className={`interest-card ${selected ? 'selected' : ''}`}>
      <div className="interest-label">{label}</div>
      {selected && <div className="interest-check">✓</div>}
    </div>
  )
}
