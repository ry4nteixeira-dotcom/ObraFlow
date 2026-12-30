// Fase 2, contra a API e o banco de verdade: criar conta, sair, entrar e mexer na empresa.
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'

const PASSWORD = 'telhado azul de agosto'
const octet = () => Math.floor(Math.random() * 250)

test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'X-Forwarded-For': `10.${octet()}.${octet()}.${octet()}` })
})

async function expectAccessibleAndFitting(page: Page) {
  for (const width of [320, 360, 768, 1280]) {
    // alta o bastante para a barra presa ao pé não cobrir um campo no instante da medida
    await page.setViewportSize({ width, height: 1600 })
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(report.violations, `em ${width} px`).toEqual([])
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, `rolagem lateral em ${width} px`).toBeLessThanOrEqual(0)
  }
}

async function signUp(page: Page, company: string) {
  const email = `pessoa-${randomUUID()}@exemplo.com`
  await page.goto('/cadastrar')
  await page.getByLabel('Seu nome').fill('Ana Souza')
  await page.getByLabel('Nome da empresa').fill(company)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()
  return email
}

const openAccount = (page: Page) =>
  page
    .getByRole('button', { name: /^(Ana Souza|Conta)/ })
    .filter({ visible: true })
    .click()

test('a person creates the company, leaves and comes back', async ({ page }) => {
  const email = await signUp(page, 'Reformas Souza')
  await expect(page.getByText('Seu papel: Proprietário')).toBeVisible()
  await expectAccessibleAndFitting(page)

  await openAccount(page)
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()

  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(PASSWORD)
  await page.getByLabel('Senha').press('Enter')
  await expect(page.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible()
})

test('the company data is saved and the long name does not break the screen', async ({ page }) => {
  await signUp(page, 'Construtora e Reformas dos Irmãos Albuquerque Cavalcanti de Vasconcelos')
  await page.getByRole('link', { name: 'Empresa' }).filter({ visible: true }).click()

  await page.getByLabel('CNPJ ou CPF').fill('12345678000190')
  await page.getByRole('button', { name: 'Salvar dados' }).click()

  await expect(page.getByText('Dados salvos.')).toBeVisible()
  await expectAccessibleAndFitting(page)
  await page.reload()
  await expect(page.getByLabel('CNPJ ou CPF')).toHaveValue('12345678000190')
})

test('without a confirmed e-mail nobody is invited', async ({ page }) => {
  await signUp(page, 'Reformas Souza')

  await page.getByRole('link', { name: 'Pessoas' }).filter({ visible: true }).click()

  await expect(page.getByRole('button', { name: 'Enviar convite' })).toBeDisabled()
  await expect(page.getByText('Só você por aqui.', { exact: false })).toBeVisible()
  await expectAccessibleAndFitting(page)
})

test('server errors land next to the field', async ({ page }) => {
  await page.goto('/cadastrar')
  await page.getByLabel('Seu nome').fill('Ana Souza')
  await page.getByLabel('Nome da empresa').fill('Reformas Souza')
  await page.getByLabel('E-mail').fill(`pessoa-${randomUUID()}@exemplo.com`)
  await page.getByLabel('Senha').fill('123456789012')

  await page.getByRole('button', { name: 'Criar conta' }).click()

  await expect(page.getByText('Esta senha é muito usada. Escolha outra.')).toBeVisible()
  await expect(page.getByLabel('Senha')).toBeFocused()
  await expectAccessibleAndFitting(page)
})

test('the screens of the e-mail links are accessible', async ({ page }) => {
  for (const path of [
    '/recuperar-senha',
    '/redefinir-senha#token-que-nao-vale-mais-000000',
    '/confirmar-email#token-que-nao-vale-mais-000000',
    '/convite#token-que-nao-vale-mais-000000',
    '/nao-existe',
  ]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectAccessibleAndFitting(page)
  }
})
