import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const WIDTHS = [320, 360, 768, 1280] // RNF-05
const HEALTH = '**/api/v1/health'
// o formato publicado: um commit inteiro, que não pode alargar a página
const PUBLISHED = { status: 'ok', version: '0123456789abcdef0123456789abcdef01234567' }
const FAILURE = {
  status: 500,
  contentType: 'application/problem+json',
  body: JSON.stringify({ code: 'internal_error', request_id: '0123456789abcdef0123456789abcdef' }),
}

async function expectAccessibleAndFitting(page: Page) {
  const report = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(report.violations).toEqual([])
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow, 'a página não pode rolar para os lados').toBeLessThanOrEqual(0)
}

test('the built page talks to the real API under the content security policy', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    // o ícone do site ainda não existe: depende do design da Fase 1
    if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) {
      problems.push(message.text())
    }
  })

  await page.goto('/')

  await expect(page.getByRole('status')).toContainText('Servidor no ar')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  expect(problems).toEqual([])
})

test('works with reduced motion, without animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  await page.goto('/')

  await expect(page.getByRole('status')).toContainText('Servidor no ar')
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test('the published prototypes work under the content security policy', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('requestfailed', (request) => problems.push(request.url()))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) {
      problems.push(message.text())
    }
  })

  await page.goto('/prototipos/obra.html')

  // a Régua é desenhada por script e a fonte vem do próprio site
  await expect(page.getByText('Atenção: custo 19 pontos à frente do progresso')).toBeVisible()
  expect(await page.evaluate(() => document.fonts.check('16px Archivo'))).toBe(true)
  await expectAccessibleAndFitting(page)
  expect(problems).toEqual([])
})

test('the direction sample measures again when the progress is saved', async ({ page }) => {
  await page.goto('/prototipos/amostra.html')
  const sample = page.locator('#experimento')
  await expect(sample).toContainText('Atenção: custo 19 pontos à frente do progresso')

  await page.getByLabel('Quanto da alvenaria está feito, em %').fill('50')
  await page.getByRole('button', { name: 'Salvar progresso' }).click()

  // 59% do custo contra 50% do serviço: 9 pontos não pedem atenção (RN-26)
  await expect(sample).toContainText('Custo 9 pontos à frente do progresso')
  await expect(sample).not.toContainText('Atenção')
  await expectAccessibleAndFitting(page)
})

for (const width of WIDTHS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 800 } })

    test('success', async ({ page }) => {
      await page.route(HEALTH, (route) => route.fulfill({ json: PUBLISHED }))
      await page.goto('/')
      await expect(page.getByRole('status')).toContainText('Versão: 0123456')
      await expectAccessibleAndFitting(page)
    })

    test('loading, with the waking-up notice', async ({ page }) => {
      await page.clock.install()
      await page.route(HEALTH, () => {}) // nunca responde
      await page.goto('/')
      await expect(page.getByRole('status')).toContainText('Carregando')
      await page.clock.runFor(5_000)
      await expect(page.getByRole('status')).toContainText('pode estar acordando')
      // o axe usa temporizadores próprios, que precisam voltar a andar
      await page.clock.resume()
      await expectAccessibleAndFitting(page)
    })

    test('error, and trying again with the keyboard', async ({ page }) => {
      await page.route(HEALTH, (route) => route.fulfill(FAILURE), { times: 1 })
      await page.goto('/')
      await expect(page.getByRole('alert')).toContainText('Código: 0123456789')
      await expectAccessibleAndFitting(page)

      await page.keyboard.press('Tab')
      await expect(page.getByRole('button', { name: 'Tentar de novo' })).toBeFocused()
      await page.keyboard.press('Enter')

      await expect(page.getByRole('status')).toContainText('Servidor no ar')
    })
  })
}

test('the pattern prototypes are accessible and fit the screen', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('requestfailed', (request) => problems.push(request.url()))
  const names = [
    'componentes',
    'navegacao',
    'padrao-lista',
    'padrao-formulario',
    'padrao-detalhe',
    'padrao-dialogo',
  ]

  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 800 })
    for (const name of names) {
      await page.goto(`/prototipos/${name}.html`)
      await expectAccessibleAndFitting(page)
    }
  }
  expect(problems).toEqual([])
})
