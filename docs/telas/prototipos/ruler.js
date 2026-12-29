// Desenha a Régua a partir dos atributos data-*. É protótipo da Fase 1, não código do produto.
//
//   data-progress      progresso, de 0 a 100 (obrigatório)
//   data-planned       custo previsto, em reais ("3200.00"); sem ele, mostra só o progresso
//   data-committed     custo comprometido, em reais
//   data-level="work"  linha de obra: o alerta vem das etapas (RN-26), em data-alert-stage
//   data-layout="row"  só a barra e a frase, para linha de tabela que já traz nome e números
//   data-layout="scale" só os números da escala, no cabeçalho dessa tabela
;(() => {
  const SVG = 'http://www.w3.org/2000/svg'
  // a escala vai até 100 e reserva um trecho até 120; além disso, marca de corte
  const SCALE_END = 120
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  const ALERT_ICON = 'M10 3 18 17H2L10 3Zm0 5v4m0 2.5v.5'

  const at = (value) => `${(Math.min(value, SCALE_END) / SCALE_END) * 100}%`
  const toCents = (text) => Math.round(Number(text) * 100)
  const reais = (cents) => money.format(cents / 100)
  const points = (value) => `${value} ${value === 1 ? 'ponto' : 'pontos'}`

  function element(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined) node.textContent = text
    return node
  }

  function shape(tag, attributes, text) {
    const node = document.createElementNS(SVG, tag)
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
    if (text !== undefined) node.textContent = text
    return node
  }

  function drawBar(svg, progress, cost, top) {
    const y = 28 - top
    const bottom = 48 - top
    const beyond = `${((SCALE_END - 100) / SCALE_END) * 100}%`
    svg.append(
      shape('rect', { class: 'ruler-track', x: 0, y, width: at(100), height: 16 }),
      shape('rect', { class: 'ruler-beyond', x: at(100), y, width: beyond, height: 16 }),
      shape('rect', { class: 'ruler-done', x: 0, y, width: at(progress), height: 16 }),
      shape('line', {
        class: 'ruler-end',
        x1: at(100),
        x2: at(100),
        y1: Math.max(18 - top, 2),
        y2: bottom,
      }),
    )
    if (cost === undefined) return
    const marker = shape('svg', { class: 'ruler-cost', x: at(cost), y: 0, overflow: 'visible' })
    marker.append(
      shape('line', { class: 'ruler-halo', x1: 0, x2: 0, y1: 22 - top, y2: bottom }),
      shape('line', { x1: 0, x2: 0, y1: 22 - top, y2: bottom }),
      shape('path', { d: `M0 ${47 - top} 7 ${59 - top}H-7Z` }),
    )
    svg.append(marker)
    if (cost <= SCALE_END) return
    const cut = shape('svg', { x: '100%', y: 0, overflow: 'visible' })
    const slashes = `M-12 ${bottom} -6 ${24 - top}M-19 ${bottom} -13 ${24 - top}`
    cut.append(shape('path', { class: 'ruler-break', d: slashes }))
    svg.append(cut)
  }

  function scale(progress, cost, { ticks = true, bar = true } = {}) {
    // sem os números em cima, o desenho sobe
    const top = ticks ? 0 : 20
    const height = bar ? 60 - top : 30
    const svg = shape('svg', { height, 'aria-hidden': 'true', focusable: 'false' })
    for (let value = 0; ticks && value <= 100; value += 5) {
      const major = value % 10 === 0
      svg.append(
        shape('line', {
          class: major ? 'ruler-tick' : 'ruler-tick ruler-wide',
          x1: at(value),
          x2: at(value),
          y1: major ? 18 : 23,
          y2: 28,
        }),
      )
    }
    for (const value of ticks ? [0, 20, 40, 50, 60, 80, 100] : []) {
      let className = 'ruler-label'
      if (value === 50) className += ' ruler-narrow'
      else if (value % 100 !== 0) className += ' ruler-wide'
      if (value === 100) className += ' ruler-label-end'
      const anchor = value === 0 ? 'start' : 'middle'
      svg.append(
        shape('text', { class: className, x: at(value), y: 12, 'text-anchor': anchor }, value),
      )
    }
    if (bar) drawBar(svg, progress, cost, top)
    const box = element('div', 'ruler-scale')
    box.append(svg)
    return box
  }

  // devolve a frase e se ela pede atenção (RN-26)
  function judge({ level, alertStage, progress, planned, committed }) {
    if (level === 'work' && alertStage) {
      return { alert: true, text: `Atenção na etapa ${alertStage}` }
    }
    if (planned === 0) {
      return committed > 0
        ? { alert: true, text: `Atenção: ${reais(committed)} de custo sem previsão` }
        : { alert: false, text: 'Sem custo previsto' }
    }
    if (level !== 'work' && committed > planned) {
      const excess = reais(committed - planned)
      return { alert: true, text: `Atenção: custo ${excess} acima do previsto` }
    }
    if (committed === 0) return { alert: false, text: 'Nenhum custo lançado ainda' }
    // arredonda antes de comparar: 10 pontos exatos não são "mais de 10"
    const gap = Math.round(((committed / planned) * 100 - progress) * 1e4) / 1e4
    if (gap <= 0) return { alert: false, text: 'Custo não passou do progresso' }
    const phrase = `custo ${points(Math.round(gap))} à frente do progresso`
    if (level !== 'work' && gap > 10) return { alert: true, text: `Atenção: ${phrase}` }
    return { alert: false, text: phrase[0].toUpperCase() + phrase.slice(1) }
  }

  function draw(host) {
    const { layout } = host.dataset
    if (layout === 'scale') {
      host.append(scale(0, undefined, { bar: false }))
      return
    }
    const { progress: rawProgress, planned: rawPlanned, committed: rawCommitted } = host.dataset
    const progress = Number(rawProgress)
    const withMoney = rawPlanned !== undefined
    const planned = withMoney ? toCents(rawPlanned) : 0
    const committed = withMoney ? toCents(rawCommitted) : 0
    const cost = withMoney && planned > 0 ? (committed / planned) * 100 : undefined

    const head = element('div', 'ruler-head')
    head.append(element('h3', 'ruler-name', host.dataset.name))
    if (withMoney && (planned > 0 || committed > 0)) {
      const amount = planned > 0 ? `${reais(committed)} de ${reais(planned)}` : reais(committed)
      head.append(element('p', 'ruler-money num', amount))
    }

    const values = element('p', 'ruler-values num')
    const done = element('span')
    done.append(element('i', 'ruler-key-done'), `Progresso ${Math.round(progress)}%`)
    values.append(done)
    if (cost !== undefined) {
      const spent = element('span')
      spent.append(element('i', 'ruler-key-cost'), `Custo ${Math.round(cost)}% do previsto`)
      values.append(spent)
    }

    // na tabela, seta no zero é só ruído: a frase já diz que não há custo
    if (layout === 'row') host.append(scale(progress, committed ? cost : undefined, { ticks: false }))
    else host.append(head, scale(progress, cost), values)

    if (!withMoney) return
    const verdict = judge({
      level: host.dataset.level,
      alertStage: host.dataset.alertStage,
      progress,
      planned,
      committed,
    })
    const note = element('p', 'ruler-note num')
    if (verdict.alert) {
      host.classList.add('ruler-alert')
      // na linha da obra o problema é de uma etapa: a seta dela não muda de cor
      if (host.dataset.level !== 'work') host.classList.add('ruler-over')
      const icon = shape('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' })
      icon.append(shape('path', { d: ALERT_ICON }))
      note.append(icon, element('span', '', verdict.text))
    } else {
      note.textContent = verdict.text
    }
    host.append(note)
  }

  document.querySelectorAll('.ruler').forEach(draw)
})()
