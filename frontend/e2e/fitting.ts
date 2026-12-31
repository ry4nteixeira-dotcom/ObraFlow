import { expect, type Page } from '@playwright/test'
import { accessibilityProblems } from './accessibility'

/** WCAG e nada de rolagem lateral, do celular pequeno ao computador (RNF-04, RNF-05). */
export async function expectAccessibleAndFitting(page: Page) {
  for (const width of [320, 360, 768, 1280]) {
    // mais alta que qualquer tela: a barra presa ao pé não cobre nada no instante da medida
    await page.setViewportSize({ width, height: 4000 })
    expect(await accessibilityProblems(page), `em ${width} px`).toEqual([])
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    // diagnóstico temporário: a falha só aparece no Firefox do CI
    const culprit = overflow > 0 ? await page.evaluate(whoOverflows) : ''
    expect(overflow, `rolagem lateral em ${width} px ${culprit}`).toBeLessThanOrEqual(0)
  }
}

function whoOverflows() {
  const over = () => document.documentElement.scrollWidth - window.innerWidth
  const box = (el: Element) => {
    const r = el.getBoundingClientRect()
    const name = `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`
    return `${name} [${r.left.toFixed(1)}..${r.right.toFixed(1)}] ${el.scrollWidth}/${el.clientWidth}`
  }
  const path: string[] = []
  let node: Element = document.body
  for (;;) {
    // o filho que, escondido, acaba com a rolagem
    const child = [...node.children].find((el) => {
      const { style } = el as HTMLElement
      const before = style.display
      style.display = 'none'
      const gone = over() <= 0
      style.display = before
      return gone
    })
    if (!child) break
    path.push(box(child))
    node = child
  }
  const wide = [...document.querySelectorAll('body *')]
    .filter((el) => el.getBoundingClientRect().right > window.innerWidth)
    .slice(0, 12)
  return JSON.stringify({ path, inside: [...node.children].map(box), wide: wide.map(box) }, null, 1)
}
