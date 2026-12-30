/** `<dialog>` modal: o navegador prende o foco e o Esc fecha sem agir (padrao-dialogo.md). */
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  // fecha antes de o React tirar o elemento: assim o foco volta a quem abriu
  useLayoutEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="dialog on-surface"
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="stack">
        <h2 id={heading} className="text-title-2">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
