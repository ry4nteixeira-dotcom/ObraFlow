/** Escolher um cliente pelo nome, ou cadastrar um novo sem sair da tela. */
import { useDeferredValue, useId, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { call } from '../../lib/api/call'
import { api } from '../../lib/api/client'
import { created, useAttemptId } from '../../lib/attempt'
import { messageFor } from '../../lib/messages'
import { Icon } from '../../ui/icons'
import { clientsQuery } from './api'

export type Picked = { id: string; name: string }

export function ClientPicker({
  value,
  onPick,
  error,
}: {
  value: Picked | null
  onPick: (client: Picked | null) => void
  error?: string
}) {
  const id = useId()
  const queries = useQueryClient()
  const attemptId = useAttemptId()
  const [text, setText] = useState('')
  const [failure, setFailure] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const search = useDeferredValue(text.trim())
  const found = useQuery({ ...clientsQuery(search, { page_size: 6 }), enabled: !value })
  const items = found.data?.items ?? []
  const exact = items.some((item) => item.name.toLowerCase() === search.toLowerCase())

  async function create() {
    const name = search
    setSending(true)
    setFailure(null)
    const client = { id: attemptId(name), name }
    try {
      await created(call(api.POST('/api/v1/clients', { body: client })))
      await queries.invalidateQueries({ queryKey: ['clients'] })
      onPick(client)
      setText('')
    } catch (reason) {
      setFailure(messageFor(reason))
    }
    setSending(false)
  }

  const problem = failure ?? error
  if (value) {
    return (
      <div className="control">
        <span className="field-label">Cliente</span>
        <div className="picked">
          <b>{value.name}</b>
          <button type="button" className="link-button" onClick={() => onPick(null)}>
            Trocar
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="control">
      <label className="field-label" htmlFor={id}>
        Cliente
      </label>
      <input
        id={id}
        className="field"
        type="search"
        autoComplete="off"
        maxLength={160}
        placeholder="Escreva o nome"
        value={text}
        aria-invalid={problem ? true : undefined}
        aria-describedby={problem ? `${id}-error` : undefined}
        onChange={(event) => setText(event.target.value)}
        // Enter escolhe quando só sobrou um, em vez de enviar o formulário
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          event.preventDefault()
          if (items.length === 1) onPick(items[0]!)
        }}
      />
      {problem && (
        <span className="field-error" id={`${id}-error`}>
          <Icon name="atencao" /> {problem}
        </span>
      )}
      {(items.length > 0 || search.length > 1) && (
        <div className="options" role="group" aria-label="Clientes encontrados">
          {items.map((item) => (
            <button key={item.id} type="button" onClick={() => onPick(item)}>
              {item.name}
            </button>
          ))}
          {search.length > 1 && found.data && !exact && (
            <button type="button" disabled={sending} onClick={() => void create()}>
              <b>Cadastrar “{search}”</b>
            </button>
          )}
        </div>
      )}
      <span className="sr-only" role="status">
        {found.data ? `${found.data.total} clientes encontrados` : ''}
      </span>
    </div>
  )
}
