import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

/** Tela geral de erro: um componente que quebra não deixa a página em branco. */
export class ErrorBoundary extends Component<Props, { broken: boolean }> {
  state = { broken: false }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main>
        <div role="alert">
          <h1>Algo deu errado</h1>
          <p>Recarregue a página. O que você já salvou continua salvo.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Recarregar a página
          </button>
        </div>
      </main>
    )
  }
}
