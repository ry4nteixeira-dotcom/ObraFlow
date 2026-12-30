/** As contas da obra, na ordem do vencimento, com os dois lados (RF-15). */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useAdmin } from '../../lib/session'
import { Empty, Results } from '../../ui/Results'
import { entriesQuery } from '../finance/api'
import { EntryRows } from '../finance/EntryRows'
import { isOpen } from './api'
import { useProject } from './ProjectLayout'

export function EntriesPage() {
  const project = useProject()
  const admin = useAdmin()
  const [page, setPage] = useState(1)
  const entries = useQuery(entriesQuery({ project_id: project.id, page }))
  return (
    <section className="stack" aria-labelledby="h-lancamentos">
      <h2 id="h-lancamentos" className="text-title-2">
        Lançamentos
      </h2>
      {isOpen(project.status) && (
        <div className="form-actions">
          <Link className="button" to={`/financeiro/nova?obra=${project.id}`} viewTransition>
            Lançar custo
          </Link>
          {admin && (
            <Link
              className="button button-secondary"
              to={`/financeiro/nova?obra=${project.id}&tipo=receber`}
              viewTransition
            >
              Lançar recebimento
            </Link>
          )}
        </div>
      )}
      <Results
        query={entries}
        onPage={setPage}
        empty={
          <Empty title="Nenhuma conta nesta obra ainda">
            {admin
              ? 'O que se gasta aqui mostra se a margem se mantém. As parcelas do cliente são geradas no orçamento aceito.'
              : 'O que se gasta aqui mostra se a margem da obra se mantém.'}
          </Empty>
        }
      >
        {(items) => <EntryRows entries={items} ofProject />}
      </Results>
    </section>
  )
}
