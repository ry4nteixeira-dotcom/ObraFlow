// A página de apresentação (Fase 14): estática, sem script, servida aqui direto dos arquivos.
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { expectAccessibleAndFitting } from './fitting'

const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url))
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}

async function open(page: Page) {
  const problems: string[] = []
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
  // com os cabeçalhos que o Cloudflare Pages vai mandar, para a política valer aqui também
  const policy = /Content-Security-Policy: (.+)/.exec(file('landing/_headers').toString())![1]!
  await page.route('http://landing.test/**', (route) => {
    const path = new URL(route.request().url()).pathname.slice(1) || 'index.html'
    return route.fulfill({
      body: file(`landing/${path}`),
      contentType: TYPES[extname(path)],
      headers: { 'Content-Security-Policy': policy },
    })
  })
  await page.goto('http://landing.test/')
  return problems
}

test('says what the product does, leads to the account and has no script', async ({ page }) => {
  const problems = await open(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Veja a margem da obra antes de ela acabar',
  )
  await expect(page.getByRole('link', { name: 'Criar conta' }).first()).toHaveAttribute(
    'href',
    'https://obraflux.onrender.com/cadastrar',
  )
  await expect(page.getByText('dados fictícios')).toBeVisible()
  expect(await page.locator('script').count()).toBe(0)
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).not.toBe(0)
    expect(await image.getAttribute('alt')).not.toBeNull()
  }
  expect(problems).toEqual([])
})

test('fits and is accessible from the small phone to the computer', async ({ page }) => {
  await open(page)
  await expectAccessibleAndFitting(page)
})

test('the layers move with the scroll, and stand still with reduced motion', async ({ page }) => {
  await open(page)
  const moving = () =>
    page
      .locator('.layer')
      .evaluateAll((layers) => layers.map((layer) => getComputedStyle(layer).animationName))
  const supported = await page.evaluate(() => CSS.supports('animation-timeline', 'view()'))
  if (supported) expect(await moving()).not.toContain('none')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(new Set(await moving())).toEqual(new Set(['none']))
})

test('the colors and sizes are the same as in the product', () => {
  expect(file('landing/tokens.css').toString()).toBe(
    file('docs/telas/prototipos/tokens.css').toString(),
  )
})
