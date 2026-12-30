/** Visão geral: cada etapa na mesma escala e a conta do contrato (docs/telas/prototipos/obra.html). */
import { Link } from 'react-router'
import { showDate, showDay } from '../../lib/dates'
import { fromText, percent, reais } from '../../lib/money'
import { Icon } from '../../ui/icons'
import { Empty } from '../../ui/Results'
import { Ruler } from '../../ui/Ruler'
import { lastMeasured, type Project, type Stage } from './api'
import { useProject } from './ProjectLayout'

export function Overview() {
  const project = useProject()
  const measured = lastMeasured(project.stages)
  return (
    <>
      <section aria-labelledby="h-etapas">
        <div className="section-head">
          <h2 id="h-etapas" className="text-title-2">
            Etapas
          </h2>
          {project.stages.length > 0 && (
            <p className="text-caption num">
              {measured ? `Progresso informado em ${showDate(measured)}` : 'Obra ainda não começou'}
            </p>
          )}
        </div>
        {project.stages.length === 0 ? (
          <Empty
            title="Nenhuma etapa ainda"
            action={
              <Link className="button" to={`/obras/${project.id}/etapas`} viewTransition>
                Dividir em etapas
              </Link>
            }
          >
            As etapas dizem quanto a obra andou e onde o custo aperta.
          </Empty>
        ) : (
          <Stages project={project} />
        )}
      </section>
      <Accounts project={project} />
    </>
  )
}

function Stages({ project }: { project: Project }) {
  // os papéis ficam escritos porque, no celular, o CSS muda o display da tabela
  return (
    <table className="stages" role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">
            Etapa
          </th>
          <th scope="col" role="columnheader">
            <span className="sr-only">Serviço feito, de 0 a 100%</span>
          </th>
          <th scope="col" role="columnheader" className="right">
            Feito
          </th>
          <th scope="col" role="columnheader" className="right">
            Previsto
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {project.stages.map((stage, index) => (
          <StageRow key={stage.id} stage={stage} order={index} />
        ))}
      </tbody>
    </table>
  )
}

function StageRow({ stage, order }: { stage: Stage; order: number }) {
  return (
    <tr id={`etapa-${stage.id}`} role="row">
      <th scope="row" role="rowheader" className="stage-name">
        <span className="text-title-3">{stage.name}</span>
        {stage.overdue ? (
          <span className="status status-danger">
            <Icon name="atencao" /> Venceu em {showDay(stage.due_on!)}
          </span>
        ) : (
          stage.due_on && <span className="text-caption num">Entrega {showDay(stage.due_on)}</span>
        )}
      </th>
      <td role="cell" className="stage-ruler">
        <Ruler layout="row" progress={stage.progress} pull={order} />
      </td>
      <td role="cell" className="stage-done right num">
        <b className="text-figure-2">{stage.progress}%</b>{' '}
        <span className="stage-unit text-caption">feito</span>
      </td>
      <td role="cell" className="stage-money right num">
        <b className="text-figure-2">{reais(stage.planned_cost)}</b>{' '}
        <span className="stage-unit text-caption">previstos</span>
      </td>
    </tr>
  )
}

function Accounts({ project }: { project: Project }) {
  const contracted = fromText(project.contracted, 2)
  return (
    <section className="accounts" aria-labelledby="h-contas">
      <h2 id="h-contas" className="text-title-2">
        Contas da obra
      </h2>
      <div className="sums">
        <div className="sum">
          <h3 className="text-title-3">No contrato</h3>
          <dl className="num">
            <div>
              <dt>Contratado</dt>
              <dd className="text-figure-2">{reais(contracted)}</dd>
            </div>
            <div className="sum-minus">
              <dt>Custo previsto</dt>
              <dd className="text-figure-2">{reais(project.planned_cost)}</dd>
            </div>
            <div className="sum-result">
              <dt>Margem prevista</dt>
              <dd className="text-figure-1">
                {project.planned_margin === null
                  ? 'Sem valor contratado'
                  : percent(project.planned_margin)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <p className="text-caption">
        Contratado é a soma do que o cliente aceitou: o orçamento, os aditivos e, a menos, as{' '}
        <Link to={`/obras/${project.id}/aditivos`} viewTransition>
          supressões
        </Link>
        .
      </p>
    </section>
  )
}
