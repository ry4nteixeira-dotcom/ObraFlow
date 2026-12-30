/** Título na moldura azul e conteúdo na folha branca. */
import { useEffect, type ReactNode } from 'react'
import { EmailBanner } from '../features/identity/EmailBanner'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title}, ObraFlux`
  }, [title])
}

export function Page({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  useTitle(title)
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="text-title-1">{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      <main id="conteudo" className="paper on-surface">
        <div>
          <EmailBanner />
          {children}
        </div>
      </main>
    </>
  )
}

export function NoAccess() {
  return (
    <Page title="Sem acesso">
      <div className="empty">
        <h2 className="text-title-3">Você não tem acesso a esta página</h2>
        <p>Peça o acesso a um administrador da empresa.</p>
      </div>
    </Page>
  )
}
