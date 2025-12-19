import React from 'react'

type InputProps = ({
  label?: string
  textarea?: false
} & React.InputHTMLAttributes<HTMLInputElement>) | ({
  label?: string
  textarea: true
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>)

export default function Input(props: InputProps) {
  const { label, textarea, ...rest } = props as InputProps

  if (textarea) {
    const textProps = rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>
    return (
      <div className="form-row">
        {label && <label>{label}</label>}
        <textarea {...textProps} />
      </div>
    )
  }

  const inputProps = rest as React.InputHTMLAttributes<HTMLInputElement>
  return (
    <div className="form-row">
      {label && <label>{label}</label>}
      <input {...inputProps} />
    </div>
  )
}
