// Alvo de toque (DESIGN_SYSTEM): o nome que abre a obra ou a conta tem ao menos 44 px de altura.
import { expect, test, type Locator } from '@playwright/test'
import { signUpConfirmed } from './people'

const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' })

async function expectTouchable(link: Locator) {
  await expect(link).toBeVisible()
  await link.scrollIntoViewIfNeeded()
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  // e a área é mesmo dele: nada por cima come o toque perto da borda
  expect(
    await link.evaluate((node) => {
      const { left, top, bottom } = node.getBoundingClientRect()
      return [top + 2, bottom - 2].every((y) =>
        node.contains(document.elementFromPoint(left + 4, y)),
      )
    }),
  ).toBe(true)
}

test('the names that open a project or a bill are easy to hit', async ({ page }) => {
  const send = await signUpConfirmed(page)
  const client = await send<{ id: string }>('/clients', { name: 'Marina Costa' })
  const project = await send<{ id: string }>('/projects', {
    name: 'Fachada',
    client_id: client.id,
    base_contract_amount: '1000.00',
    stages: [{ id: crypto.randomUUID(), name: 'Pintura', planned_cost: '600.00' }],
  })
  const due = new Date(Date.now() - 3 * 86_400_000).toLocaleDateString('sv-SE', {
    timeZone: 'America/Sao_Paulo',
  })
  await send('/finance/entries', {
    id: crypto.randomUUID(),
    direction: 'payable',
    category: 'material',
    description: 'Tinta',
    amount: '100.00',
    due_on: due < today() ? due : today(),
    project_id: project.id,
  })

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    for (const [path, name] of [
      ['/obras', 'Fachada'],
      ['/financeiro', 'Tinta'],
      [`/obras/${project.id}`, 'Tinta'],
      ['/', 'Tinta'],
    ] as const) {
      await page.goto(path)
      await expectTouchable(page.getByRole('link', { name, exact: true }))
    }
  }
})
