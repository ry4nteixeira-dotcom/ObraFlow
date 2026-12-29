// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { ErrorBoundary } from './ErrorBoundary'

const server = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', server)
})

afterEach(() => {
  cleanup()
  server.mockReset()
  onlineManager.setOnline(true)
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const pass = (milliseconds: number) => act(() => vi.advanceTimersByTimeAsync(milliseconds))

function answer(status: number, body: object): () => Promise<Response> {
  const type = status < 400 ? 'application/json' : 'application/problem+json'
  return () =>
    Promise.resolve(
      new Response(JSON.stringify(body), { status, headers: { 'content-type': type } }),
    )
}

const healthy = answer(200, { status: 'ok', version: '0123456789abcdef0123456789abcdef01234567' })

// um servidor que não responde; como o fetch real, desiste quando o sinal é abortado
const silent: typeof fetch = (input, init) =>
  new Promise((_, reject) => {
    const signal = init?.signal ?? (input as Request).signal
    signal.addEventListener('abort', () => reject(signal.reason))
  })

const retryButton = () => screen.queryByRole('button', { name: 'Tentar de novo' })

test('shows loading and then that the server is up, with the short version', async () => {
  server.mockImplementation(healthy)

  render(<App />)
  expect(screen.getByRole('status').textContent).toContain('Carregando')

  await pass(0)
  expect(screen.getByRole('status').textContent).toContain('Servidor no ar')
  expect(screen.getByRole('status').textContent).toContain('Versão: 0123456')
  expect(screen.getByRole('status').textContent).not.toContain('01234567')
})

test('asks the health route of its own origin', async () => {
  server.mockImplementation(healthy)

  render(<App />)
  await pass(0)

  const [request] = server.mock.calls[0]!
  expect((request as Request).url).toBe(`${window.location.origin}/api/v1/health`)
})

test('shows the error with its code and lets the person try again', async () => {
  server.mockImplementationOnce(answer(500, { code: 'internal_error', request_id: 'abc123' }))
  server.mockImplementationOnce(healthy)

  render(<App />)
  await pass(0)
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('Não foi possível falar com o servidor')
  expect(alert.textContent).toContain('Código: abc123')

  fireEvent.click(retryButton()!)
  await pass(0)
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByRole('status').textContent).toContain('Servidor no ar')
})

test('goes back to loading while trying again, so the button cannot be pressed twice', async () => {
  server.mockImplementationOnce(answer(500, {}))
  server.mockImplementation(silent)

  render(<App />)
  await pass(0)
  fireEvent.click(retryButton()!)
  await pass(0)

  expect(screen.getByRole('status').textContent).toContain('Carregando')
  expect(retryButton()).toBeNull()
})

test('shows the status as the code when the answer brings none', async () => {
  server.mockImplementation(() => Promise.resolve(new Response('<html></html>', { status: 502 })))

  render(<App />)
  await pass(0)

  expect(screen.getByRole('alert').textContent).toContain('Código: HTTP 502')
})

test('shows the error without a code when the network fails', async () => {
  server.mockRejectedValue(new TypeError('Failed to fetch'))

  render(<App />)
  await pass(0)

  expect(screen.getByRole('alert').textContent).not.toContain('Código')
  expect(retryButton()).not.toBeNull()
})

test('shows the error instead of waiting forever when the browser is offline', async () => {
  onlineManager.setOnline(false)
  server.mockRejectedValue(new TypeError('Failed to fetch'))

  render(<App />)
  await pass(0)

  expect(retryButton()).not.toBeNull()
})

test('says the server may be waking up after 5 seconds', async () => {
  server.mockImplementation(silent)

  render(<App />)
  await pass(4999)
  expect(screen.getByRole('status').textContent).not.toContain('acordando')

  await pass(1)
  expect(screen.getByRole('status').textContent).toContain('pode estar acordando')
})

test('gives up after 90 seconds', async () => {
  server.mockImplementation(silent)

  render(<App />)
  await pass(89_999)
  expect(retryButton()).toBeNull()

  await pass(1) // o prazo vence
  await pass(1) // o TanStack Query avisa a tela no tique seguinte
  expect(retryButton()).not.toBeNull()
})

test('shows a general error screen when a component breaks', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {}) // o React registra o erro capturado
  function Broken(): never {
    throw new Error('quebrou')
  }

  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  )

  expect(screen.getByRole('main')).not.toBeNull() // continua sendo o conteúdo da página
  expect(screen.getByRole('alert').textContent).toContain('Algo deu errado')
  expect(screen.getByRole('alert').textContent).not.toContain('quebrou')
  expect(screen.getByRole('button', { name: 'Recarregar a página' })).not.toBeNull()
})
