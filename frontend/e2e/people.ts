// Quem usa o sistema nos testes: conta nova, e-mail confirmado e dados criados pela própria API.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'
import { API_LOG } from '../playwright.config'

export const PASSWORD = 'telhado azul de agosto'
const octet = () => Math.floor(Math.random() * 250)

/** Cada pessoa finge um IP, para o limite de cadastro não misturar os testes. */
export const ownAddress = (page: Page) =>
  page.context().setExtraHTTPHeaders({
    'X-Forwarded-For': `10.${octet()}.${octet()}.${octet()}`,
  })

/** O último link enviado a este e-mail, lido do que a API escreveu. */
export async function lastToken(email: string): Promise<string> {
  let token: string | undefined
  await expect
    .poll(() => {
      const log = readFileSync(API_LOG, 'utf8')
      const start = log.lastIndexOf(`--- e-mail para ${email}`)
      token = start < 0 ? undefined : /#([A-Za-z0-9_-]{20,})/.exec(log.slice(start))?.[1]
      return token
    })
    .toBeTruthy()
  return token!
}

type Method = 'post' | 'put' | 'patch' | 'delete'
export type Send = <T>(path: string, data?: unknown, method?: Method) => Promise<T>

/** Chama a API com a sessão desta página, para montar o cenário sem repetir cliques. */
export const sender =
  (page: Page): Send =>
  async (path, data, method = 'post') => {
    const origin = new URL(page.url()).origin
    const response = await page.request[method](`/api/v1${path}`, {
      data,
      headers: { Origin: origin },
    })
    expect(response.ok(), `${method} ${path}: ${await response.text()}`).toBe(true)
    return (response.status() === 204 ? null : await response.json()) as never
  }

export async function signUpConfirmed(page: Page, company = 'Reformas Horizonte'): Promise<Send> {
  await ownAddress(page)
  await page.goto('/entrar')
  const email = `pessoa-${randomUUID()}@exemplo.com`
  const send = sender(page)
  await send('/auth/signup', {
    name: 'Paulo Lima',
    email,
    password: PASSWORD,
    organization_name: company,
  })
  await send('/auth/verify-email', { token: await lastToken(email) })
  return send
}

const line = (
  description: string,
  quantity: string,
  unit: string,
  unit_cost: string,
  category = 'material',
) => ({ id: randomUUID(), description, quantity, unit, unit_cost, category })

/** O orçamento do cenário de referência: custo de 6.200,00 e total de 8.200,00. */
export async function referenceBudget(send: Send, title = 'Reforma do apartamento 302') {
  const client = await send<{ id: string }>('/clients', {
    name: 'Marina Costa',
    email: `marina-${randomUUID()}@exemplo.com`,
  })
  const valid_until = new Date(Date.now() + 20 * 86_400_000).toISOString().slice(0, 10)
  const budget = await send<{ id: string }>('/budgets', {
    client_id: client.id,
    title,
    valid_until,
  })
  return send<{ id: string; lock_version: number }>(
    `/budgets/${budget.id}`,
    {
      lock_version: 1,
      client_id: client.id,
      title,
      markup_percent: '33.33',
      discount_amount: '66.46',
      valid_until,
      terms: 'Pagamento em três parcelas mensais, a primeira no aceite.',
      stages: [
        {
          id: randomUUID(),
          name: 'Alvenaria',
          items: [
            line('Blocos de concreto', '100', 'un', '12.00'),
            line('Pedreiro', '10', 'diárias', '200.00', 'labor'),
          ],
        },
        {
          id: randomUUID(),
          name: 'Revestimento',
          items: [
            line('Porcelanato', '50', 'm²', '40.00'),
            line('Azulejista', '4', 'diárias', '250.00', 'labor'),
          ],
        },
      ],
    },
    'put',
  )
}
