import React from 'react'

export default function Button({ variant = 'primary', children, className = '', ...props }) {
  const base = 'btn'
  const cls = `${base} ${variant === 'primary' ? 'btn-primary' : variant === 'green' ? 'btn-green' : variant === 'ghost' ? 'btn-ghost' : ''} ${className}`
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  )
}
