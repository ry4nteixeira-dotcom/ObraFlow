import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { api } from '../lib/api/client'
import { ErrorBoundary } from './ErrorBoundary'

const SLOW_AFTER_MS = 5_000 // RNF-15

class RequestFailed extends Error {
  constructor(readonly code: string) {
    super('o servidor respondeu com erro')
  }
}

/** O request_id da resposta problem+json, ou o status quando ela não traz um. */
function codeOf(problem: unknown, status: number): string {
  if (typeof problem === 'object' && problem !== null && 'request_id' in problem) {
    return String(problem.request_id)
  }
  return `HTTP ${status}`
}

async function fetchHealth(signal: AbortSignal) {
  const { data, error, response } = await api.GET('/api/v1/health', { signal })
  if (!data) throw new RequestFailed(codeOf(error, response.status))
  return data
}

/** Só aparece enquanto carrega, então o contador recomeça a cada tentativa. */
function Loading() {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <p>Carregando…</p>
      {slow && <p>O servidor pode estar acordando. Isso pode levar até um minuto e meio.</p>}
    </>
  )
}

function ServerStatus() {
  const health = useQuery({ queryKey: ['health'], queryFn: ({ signal }) => fetchHealth(signal) })

  if (health.isError) {
    return (
      <div role="alert">
        <p>Não foi possível falar com o servidor.</p>
        {health.error instanceof RequestFailed && <p>Código: {health.error.code}</p>}
        <button type="button" onClick={() => void health.refetch()}>
          Tentar de novo
        </button>
      </div>
    )
  }

  return (
    <div role="status">
      {health.isPending ? (
        <Loading />
      ) : (
        <>
          <p>Servidor no ar.</p>
          <p>Versão: {health.data.version.slice(0, 7)}</p>
        </>
      )}
    </div>
  )
}

export function App() {
  const [queries] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // sem repetição automática, que somaria prazos de 90 s; e sem pausar quando o
          // navegador se diz sem conexão, o que deixaria a tela carregando para sempre
          queries: { retry: false, networkMode: 'always' },
        },
      }),
  )
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queries}>
        <main>
          <h1>ObraFlux</h1>
          <ServerStatus />
        </main>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
