import React from 'react'

export default function Input({ label, textarea, ...props }) {
  if (textarea) {
    return (
      <div className="form-row">
        {label && <label>{label}</label>}
        <textarea {...props} />
      </div>
    )
  }
  return (
    <div className="form-row">
      {label && <label>{label}</label>}
      <input {...props} />
    </div>
  )
}
