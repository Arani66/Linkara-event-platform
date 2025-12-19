import React from 'react'

interface InterestCardProps {
  label: string
  selected: boolean
  onClick?: () => void
}

export default function InterestCard({ label, selected, onClick }: InterestCardProps) {
  return (
    <div onClick={onClick} className={`interest-card ${selected ? 'selected' : ''}`.trim()}>
      <div className="interest-label">{label}</div>
      {selected && <div className="interest-check">✓</div>}
    </div>
  )
}
