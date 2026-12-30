import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ErrorBoundary } from './ErrorBoundary'
import { routes } from './routes'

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
  const [router] = useState(() => createBrowserRouter(routes))
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queries}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
