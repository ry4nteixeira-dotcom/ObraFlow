// @vitest-environment jsdom
// Hoje, composição B: a trena e a equipe de cada etapa, e um só "Salvar o dia" (docs/telas/hoje.md).
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import { App } from '../../app/App'
import { answer, listOf, me, problem, requests, serve } from '../../test/fake-server'
import { fieldProject, projectRow } from '../../test/projects'
import { click, open, prepareScreen } from '../../test/screen'
import { dayLog, daySheet, dayWorker } from '../../test/workforce'

prepareScreen()
beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 16, 42), toFake: ['Date'] })
})

type Routes = Parameters<typeof serve>[0]
const BATCH = 'POST /api/v1/work-logs/batch'
const PROGRESS = 'PATCH /api/v1/projects/o1/stages/e1/progress'

function start(routes: Routes = {}, path = '/hoje', role: Parameters<typeof me>[0] = 'field') {
  const row = projectRow({ contracted: undefined, planned_cost: undefined })
  serve({
    'GET /api/v1/me': answer(200, me(role)),
    'GET /api/v1/projects': listOf([row]),
    'GET /api/v1/projects/o1': answer(200, fieldProject()),
    'GET /api/v1/work-logs/day': answer(200, daySheet()),
    ...routes,
  })
  open(path)
  render(<App />)
}

const stageOf = (name: string) =>
  screen
    .getAllByRole('group')
    .find((item) => item.tagName === 'DETAILS' && item.textContent!.startsWith(name))!
const add = (who: string, stage = 'Alvenaria') =>
  fireEvent.click(
    within(stageOf(stage)).getByRole('button', {
      name: `Somar meia diária a ${who}`,
      hidden: true,
    }),
  )
const bar = () => document.querySelector('.save-bar')!.textContent

test('the field starts here, with the only project it has and no amount', async () => {
  start({}, '/')

  await screen.findByRole('heading', { name: 'Hoje', level: 1 })
  await screen.findByText('Reforma do apartamento 302')
  expect(window.location.pathname).toBe('/hoje')
  expect(screen.queryByLabelText('Obra')).toBeNull() // uma só: não há o que escolher
  expect(await screen.findByText('Nada marcado ainda')).toBeTruthy()
  expect(screen.queryByText(/R\$/)).toBeNull()
  // quem não foi atribuído não aparece até ser chamado (RN-35)
  expect(screen.queryAllByText('Marcos Lima')).toHaveLength(0)
})

test('the day goes in one request, and the progress of what moved in another', async () => {
  const saved = daySheet({ logs: [dayLog('w1', 'e1', '1'), dayLog('w2', 'e1', '0.5')] })
  start({
    [BATCH]: answer(200, saved),
    [PROGRESS]: answer(200, fieldProject()),
  })
  await screen.findByText('Nada marcado ainda')
  add('João Pereira')
  add('João Pereira')
  add('Carlos Souza')
  const tape = within(stageOf('Alvenaria')).getByRole('slider')
  fireEvent.change(tape, { target: { value: '45' } })
  expect(bar()).toContain('1,5 diárias e Alvenaria em 45%')

  click('Salvar o dia')

  expect(await screen.findByText('Salvo às 16:42')).toBeTruthy()
  expect(await requests(BATCH)).toEqual([
    {
      project_id: 'o1',
      work_date: '2026-12-30',
      logs: [
        { worker_id: 'w1', stage_id: 'e1', day_fraction: '1' },
        { worker_id: 'w2', stage_id: 'e1', day_fraction: '0.5' },
      ],
    },
  ])
  expect(await requests(PROGRESS)).toEqual([{ progress: 45 }])
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Tudo salvo' }).disabled).toBe(true)
})

test('nobody passes a day and a half, and the screen says why', async () => {
  start({
    'GET /api/v1/work-logs/day': answer(200, daySheet({ logs: [dayLog('w1', 'e2', '1')] })),
  })
  await screen.findByText('1 diária já salva')

  add('João Pereira')

  const row = within(stageOf('Alvenaria')).getByText('João Pereira').closest('li')!
  expect(row.textContent).toContain('Tem 1 em outra etapa hoje')
  expect(row.textContent).toContain('Uma diária e meia é o máximo por dia nesta obra')
  const more = within(row).getByRole<HTMLButtonElement>('button', { name: /^Somar/ })
  expect(more.disabled).toBe(true)
})

test('work in another project is a warning, without its name', async () => {
  start({
    'GET /api/v1/work-logs/day': answer(
      200,
      daySheet({ workers: [dayWorker({ elsewhere: '1' })] }),
    ),
  })
  await screen.findByText('Nada marcado ainda')
  expect(screen.queryByText(/em outra obra/)).toBeNull()

  add('João Pereira')
  add('João Pereira')

  expect(
    within(stageOf('Alvenaria')).getByText(
      'Já tem uma diária hoje em outra obra: com esta, passa de uma e meia.',
    ),
  ).toBeTruthy()
})

test('someone else who worked is called into the list', async () => {
  start()
  await screen.findByText('Nada marcado ainda')

  click('Adicionar profissional')
  fireEvent.click(
    within(screen.getByRole('dialog', { name: 'Quem mais trabalhou?' })).getByRole('button', {
      name: /Marcos Lima/,
    }),
  )

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  add('Marcos Lima')
  expect(bar()).toContain('0,5 diária')
})

test('without a connection nothing is lost, and saving again sends only what is missing', async () => {
  start({
    [BATCH]: () => Promise.reject(new TypeError('sem rede')) as never,
    [PROGRESS]: answer(200, fieldProject()),
  })
  await screen.findByText('Nada marcado ainda')
  add('João Pereira')
  fireEvent.change(within(stageOf('Alvenaria')).getByRole('slider'), { target: { value: '45' } })

  click('Salvar o dia')

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('Sem conexão: as diárias não foram salvas.')
  expect(alert.textContent).toContain('O que você marcou continua aqui.')
  expect(bar()).toContain('0,5 diária')
  expect(bar()).not.toContain('45%') // o progresso já foi
  serve({ [BATCH]: answer(200, daySheet({ logs: [dayLog('w1', 'e1', '0.5')] })) })
  click('Salvar o dia')
  expect(await screen.findByText('Salvo às 16:42')).toBeTruthy()
})

test('what the server refused is told, and the marks stay', async () => {
  start({ [BATCH]: problem(403, 'log_of_other') })
  await screen.findByText('Nada marcado ainda')
  add('João Pereira')

  click('Salvar o dia')

  expect((await screen.findByRole('alert')).textContent).toContain('registrou')
  expect(bar()).toContain('0,5 diária')
})

test('closed logs and logs of others show their value without buttons', async () => {
  start({
    'GET /api/v1/work-logs/day': answer(
      200,
      daySheet({
        logs: [
          dayLog('w1', 'e1', '1', { closed: true, editable: false }),
          dayLog('w2', 'e1', '1', { editable: false }),
        ],
      }),
    ),
  })
  await screen.findByText('2 diárias já salvas')

  const rows = within(stageOf('Alvenaria')).getAllByRole('listitem')
  expect(rows[0]!.textContent).toContain('Fechada')
  expect(rows[1]!.textContent).toContain('Registrada por outra pessoa')
  for (const row of rows) expect(within(row).queryByRole('button')).toBeNull()
})

test('a paused project takes no work', async () => {
  start({
    'GET /api/v1/projects/o1': answer(200, fieldProject({ status: 'paused' })),
  })

  expect(
    await screen.findByText('Esta obra não recebe diária enquanto estiver pausada'),
  ).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Salvar o dia' })).toBeNull()
})

test('a past day has the crew and not the tape, and goes back a week at most', async () => {
  start({}, '/hoje?dia=2026-12-28')

  await screen.findByText('Nada marcado ainda')

  const day = screen.getByLabelText<HTMLInputElement>('Dia')
  expect([day.min, day.max, day.value]).toEqual(['2026-12-23', '2026-12-30', '2026-12-28'])
  expect(screen.queryByRole('slider')).toBeNull()
  expect(screen.getByText('O progresso é sempre o de hoje.')).toBeTruthy()
})

test('changing the day with marks not saved asks first', async () => {
  start()
  await screen.findByText('Nada marcado ainda')
  add('João Pereira')

  fireEvent.change(screen.getByLabelText('Dia'), { target: { value: '2026-12-29' } })

  const dialog = await screen.findByRole('dialog', { name: 'Salvar antes de sair?' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Continuar aqui' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(bar()).toContain('0,5 diária')
})

test('without projects the field knows whom to ask', async () => {
  start({ 'GET /api/v1/projects': listOf([]) })

  expect(await screen.findByText('Nenhuma obra para você ainda')).toBeTruthy()
})
