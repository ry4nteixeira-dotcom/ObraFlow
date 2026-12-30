// Controles só dos protótipos. Cada <select data-state="situacao"> da barra escolhe um estado, e os
// elementos com data-when="situacao:vazia|erro papel:gestor" aparecem só quando todas as condições
// valem. A escolha fica no endereço (#situacao=vazia), para dar para mandar o link de um estado.
;(() => {
  const controls = [...document.querySelectorAll('[data-state]')]
  if (controls.length === 0) return

  const current = () =>
    Object.fromEntries(controls.map((control) => [control.dataset.state, control.value]))

  function apply() {
    const state = current()
    for (const node of document.querySelectorAll('[data-when]')) {
      node.hidden = !node.dataset.when.split(' ').every((rule) => {
        const [key, values] = rule.split(':')
        return values.split('|').includes(state[key])
      })
    }
    document.dispatchEvent(new CustomEvent('proto:state', { detail: state }))
  }

  function readAddress() {
    const wanted = new URLSearchParams(location.hash.slice(1))
    for (const control of controls) {
      const value = wanted.get(control.dataset.state)
      if ([...control.options].some((option) => option.value === value)) control.value = value
    }
    apply()
  }

  for (const control of controls) {
    control.addEventListener('change', () => {
      history.replaceState(null, '', `#${new URLSearchParams(current())}`)
      apply()
    })
  }
  window.addEventListener('hashchange', () => {
    if (location.hash.includes('=')) readAddress()
  })
  // as telas montam o conteúdo antes; este script vem por último e só então mostra o estado
  readAddress()
})()
