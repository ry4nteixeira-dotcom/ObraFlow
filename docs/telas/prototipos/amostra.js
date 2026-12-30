// Experimento da amostra: salvar o progresso puxa a trena até o valor novo.
;(() => {
  const ruler = document.getElementById('experimento')
  const field = document.getElementById('valor')
  document.getElementById('progresso').addEventListener('submit', (event) => {
    event.preventDefault()
    ruler.dataset.progress = field.value
    ruler.dispatchEvent(new Event('ruler:update'))
  })
})()
