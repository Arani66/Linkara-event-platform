import React from 'react'

type Variant = 'primary' | 'green' | 'ghost'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  className?: string
  children: React.ReactNode
}

export default function Button({ variant = 'primary', children, className = '', ...props }: ButtonProps) {
  const base = 'btn'
  const variantClass = variant === 'primary' ? 'btn-primary' : variant === 'green' ? 'btn-green' : 'btn-ghost'
  const cls = `${base} ${variantClass} ${className}`.trim()
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  )
}
