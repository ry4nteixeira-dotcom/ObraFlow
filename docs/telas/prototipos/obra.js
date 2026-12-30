// No celular as seções da obra são um menu: ele fecha quando uma seção é escolhida.
;(() => {
  const sections = document.getElementById('secoes')
  sections.addEventListener('click', (event) => {
    if (event.target.closest('a') && sections.matches(':popover-open')) sections.hidePopover()
  })
})()
