/** Sair com algo por salvar pergunta antes; fechar a aba, também (RNF-12). */
import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router'
import { Dialog } from './Dialog'

export function LeaveGuard({
  dirty,
  what,
  onSave,
}: {
  dirty: boolean
  /** "Este orçamento tem alterações": o que se perderia. */
  what: string
  /** Devolve se salvou; só então a pessoa sai. */
  onSave: () => Promise<boolean>
}) {
  const blocker = useBlocker(
    ({ currentLocation: here, nextLocation: there }) =>
      dirty && here.pathname + here.search !== there.pathname + there.search,
  )
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  if (blocker.state !== 'blocked') return null

  async function saveAndLeave() {
    setSaving(true)
    const saved = await onSave()
    setSaving(false)
    if (saved) blocker.proceed?.()
    else blocker.reset?.()
  }

  return (
    <Dialog title="Salvar antes de sair?" onClose={() => blocker.reset()}>
      {(leave) => (
        <>
          <p>{what} que ainda não foram salvas.</p>
          <div className="form-actions">
            <button
              type="button"
              className="button"
              disabled={saving}
              onClick={() => void saveAndLeave()}
            >
              {saving ? 'Salvando…' : 'Salvar e sair'}
            </button>
            <button type="button" className="button button-secondary" onClick={leave}>
              Continuar aqui
            </button>
            <button type="button" className="button button-quiet" onClick={() => blocker.proceed()}>
              Sair sem salvar
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}
