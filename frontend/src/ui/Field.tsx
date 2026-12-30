import { useId, type ComponentProps, type ReactNode } from 'react'
import { Icon } from './icons'

type Common = { label: string; optional?: boolean; hint?: string; error?: string }

function Control({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: Common & { id: string; children: ReactNode }) {
  return (
    <div className="control">
      <label className="field-label" htmlFor={id}>
        {label}
        {optional && <span className="hint"> (opcional)</span>}
      </label>
      {children}
      {hint && (
        <span className="hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${id}-error`}>
          <Icon name="atencao" /> {error}
        </span>
      )}
    </div>
  )
}

function described(id: string, hint?: string, error?: string) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean)
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': ids.length ? ids.join(' ') : undefined,
  }
}

export function Field({
  label,
  optional,
  hint,
  error,
  ...input
}: Common & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Control id={id} label={label} optional={optional} hint={hint} error={error}>
      <input id={id} className="field" {...described(id, hint, error)} {...input} />
    </Control>
  )
}

export function Select({ label, hint, error, ...select }: Common & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Control id={id} label={label} hint={hint} error={error}>
      <select id={id} className="field" {...described(id, hint, error)} {...select} />
    </Control>
  )
}
