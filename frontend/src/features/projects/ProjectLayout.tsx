/**
 * Dentro de uma obra (docs/telas/navegacao.md): a lateral com as seções, o nome, a situação e, na
 * visão geral, a trena da obra inteira. O campo vê a mesma obra sem valores e sem a lateral.
 */
import { useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useMatch, useOutletContext, useParams } from 'react-router'
import { days, daysUntil, showDay } from '../../lib/dates'
import type { Me } from '../../lib/session'
import { Failure, Loading } from '../../ui/feedback'
import { Icon, type IconName } from '../../ui/icons'
import { useTitle } from '../../ui/Page'
import { Ruler } from '../../ui/Ruler'
import {
  isOpen,
  projectQuery,
  rowInCache,
  seesMoney,
  STATUS,
  type FieldProject,
  type Project,
} from './api'
import { FieldProjectView } from './FieldProjectView'
import { ProjectDataDialog } from './ProjectDataDialog'
import { StatusDialog } from './StatusDialog'
import './project.css'

const SECTIONS: { to: string; label: string; icon: IconName }[] = [
  { to: '', label: 'Visão geral', icon: 'geral' },
  { to: 'etapas', label: 'Etapas', icon: 'etapas' },
  { to: 'lancamentos', label: 'Lançamentos', icon: 'lancamentos' },
  { to: 'diarias', label: 'Diárias', icon: 'hoje' },
  { to: 'equipe', label: 'Equipe', icon: 'pessoas' },
  { to: 'aditivos', label: 'Aditivos', icon: 'aditivos' },
  { to: 'alteracoes', label: 'Alterações pedidas', icon: 'pedidos' },
  { to: 'acesso', label: 'Acesso de campo', icon: 'ver' },
]

const hideSections = () => document.getElementById('secoes')?.hidePopover?.()

/** O que as seções recebem: a obra já carregada, com os valores. */
export const useProject = () => useOutletContext<Project>()

export function ProjectLayout() {
  const id = useParams().id!
  const me = useOutletContext<Me>()
  const queries = useQueryClient()
  const overview = useMatch('/obras/:id') !== null
  // a linha tocada na lista: com ela o cabeçalho aparece na hora, e a trena cresce até aqui
  const [row] = useState(() => rowInCache(queries, id))
  const project = useQuery(projectQuery(id))
  const { data } = project
  useTitle(data?.name ?? row?.name ?? 'Obra')

  if (me.organization?.role === 'field') {
    return data ? (
      <FieldProjectView project={data as FieldProject} />
    ) : (
      <Bare name={row?.name ?? 'Obra'}>
        {project.isError ? (
          <Failure error={project.error} retry={() => void project.refetch()} />
        ) : (
          <Loading />
        )}
      </Bare>
    )
  }

  const known = data && seesMoney(data) ? data : null
  return (
    <div className="shell">
      <nav id="secoes" className="sidebar on-frame" aria-label="Seções da obra" popover="auto">
        <ul>
          {SECTIONS.map((section) => (
            <li key={section.to}>
              <NavLink
                to={section.to ? `/obras/${id}/${section.to}` : `/obras/${id}`}
                end
                title={section.label}
                viewTransition
                onClick={hideSections}
              >
                <Icon name={section.icon} />
                <span>{section.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main id="conteudo" tabIndex={-1}>
        <Head
          id={id}
          name={known?.name ?? row?.name ?? 'Obra'}
          project={known}
          progress={known ? known.progress : (row?.progress ?? null)}
          overview={overview}
          arriving={row !== null}
        />
        <div className="paper on-surface">
          {project.isError && !known && (
            <Failure error={project.error} retry={() => void project.refetch()} />
          )}
          {project.isPending && <Loading />}
          {known && <Outlet context={known} />}
        </div>
      </main>
    </div>
  )
}

function Bare({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <div className="page-head on-frame">
        <h1 className="text-title-1">{name}</h1>
      </div>
      <main id="conteudo" className="paper on-surface">
        <div>{children}</div>
      </main>
    </>
  )
}

function Head({
  id,
  name,
  project,
  progress,
  overview,
  arriving,
}: {
  id: string
  name: string
  project: Project | null
  progress: string | null
  overview: boolean
  arriving: boolean
}) {
  const [asking, setAsking] = useState<'status' | 'data' | null>(null)
  return (
    <header className="work on-frame">
      <div className="work-top">
        <Link className="back-link" to="/obras" viewTransition>
          <Icon name="voltar" /> Obras
        </Link>
        <button className="sections-button" type="button" popoverTarget="secoes">
          Seções da obra <Icon name="abrir" />
        </button>
      </div>
      <h1 className="text-title-1">{name}</h1>
      {overview && project && isOpen(project.status) && (
        <div className="actions">
          <Link
            className="button button-secondary"
            to={`/financeiro/nova?obra=${id}`}
            viewTransition
          >
            Lançar custo
          </Link>
          {/* na mesma tela a pessoa registra a equipe e puxa a trena de cada etapa */}
          <Link className="button" to={`/hoje?obra=${id}`} viewTransition>
            Registrar o dia
          </Link>
        </div>
      )}
      {project && (
        <div className="work-status">
          <dl className="facts">
            <div>
              <dt>Cliente</dt>
              <dd>{project.client.name}</dd>
            </div>
            <div>
              <dt>Situação</dt>
              <dd>{STATUS[project.status].label}</dd>
            </div>
          </dl>
          {project.next_statuses.length > 0 && (
            <button type="button" className="link-button" onClick={() => setAsking('status')}>
              Mudar situação
            </button>
          )}
          {isOpen(project.status) && (
            <button type="button" className="link-button" onClick={() => setAsking('data')}>
              Editar dados
            </button>
          )}
          {project.overdue && (
            <span className="notice">
              <Icon name="atencao" /> Entrega venceu há {days(-daysUntil(project.due_on!))}
            </span>
          )}
        </div>
      )}
      {overview && progress !== null && (
        <Ruler layout="hero" progress={Number(progress)} pull={arriving ? false : 0} />
      )}
      {overview && project && <Period project={project} />}
      {asking === 'status' && project && (
        <StatusDialog project={project} onClose={() => setAsking(null)} />
      )}
      {asking === 'data' && project && (
        <ProjectDataDialog project={project} onClose={() => setAsking(null)} />
      )}
    </header>
  )
}

function Period({ project }: { project: Project }) {
  const { starts_on, due_on, completed_on } = project
  if (!starts_on && !due_on && !completed_on) return null
  const left = due_on ? daysUntil(due_on) : null
  return (
    <dl className="period num">
      <div>
        {starts_on && (
          <>
            <dt>Começo</dt>
            <dd>{showDay(starts_on)}</dd>
          </>
        )}
      </div>
      <div>
        {completed_on ? (
          <>
            <dt>Concluída em</dt>
            <dd>{showDay(completed_on)}</dd>
          </>
        ) : (
          due_on && (
            <>
              <dt>Entrega prevista</dt>
              <dd>
                {showDay(due_on)}
                {left !== null && left >= 0 && (
                  <span className="nowrap">, {left === 0 ? 'hoje' : `em ${days(left)}`}</span>
                )}
              </dd>
            </>
          )
        )}
      </div>
    </dl>
  )
}
