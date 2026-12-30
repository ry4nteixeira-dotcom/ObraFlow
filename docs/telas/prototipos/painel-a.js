// Composição A do painel: todas as obras na mesma escala, uma embaixo da outra.
;(() => {
  const { el } = Apoio
  const {
    alert,
    byMargin,
    fill,
    marginOf,
    measured,
    needsMe,
    ruler,
    sharedParts,
    title,
    worksFor,
  } = Painel
  const attention = document.getElementById('atencao')
  const calm = document.getElementById('em-dia')
  const calmHead = document.getElementById('h-em-dia')
  const order = document.getElementById('ordem')
  let state = {}

  function row(work) {
    const why = work.reasons.map(({ text }) => alert(text))
    const item = el(
      'li.work-row',
      null,
      el(
        'div.work-name',
        null,
        el('h3.text-title-3', null, el('a', { href: 'obra.html' }, work.name)),
        el('p.text-caption', null, work.client),
        el('p.text-caption', null, `Entrega ${Apoio.date(work.due)}`),
      ),
      el(
        'div.work-measure',
        null,
        ruler(work, 'list'),
        el('p.work-date.text-caption.num', null, measured(work)),
        why.length > 0 && el('ul.reasons', null, why),
      ),
      el('dl.work-margin', null, el('dt', null, 'Margem projetada'), marginOf(work)),
    )
    // cada obra tem nome próprio na troca de ordem: dá para ver para onde ela foi
    item.style.viewTransitionName = `obra-${work.name.replace(/[^\p{L}\d]+/gu, '-')}`
    return item
  }

  function render() {
    const works = worksFor(state.situacao)
    const urgent = works.filter(needsMe)
    const byAttention = order.querySelector(':checked').value === 'atencao'
    const first = byAttention ? urgent : works
    const rest = byAttention ? works.filter((work) => !needsMe(work)) : []
    document.getElementById('titulo').textContent = title(state, urgent.length)
    fill(attention, first.sort(byMargin), row, 10)
    calmHead.hidden = rest.length === 0
    calmHead.textContent = `${rest.length} em dia`
    fill(calm, rest, row, 10)
  }

  order.addEventListener('change', () => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || !document.startViewTransition) render()
    else document.startViewTransition(render)
  })

  document.addEventListener('proto:state', ({ detail }) => {
    state = detail
    render()
    sharedParts(detail)
  })
})()
