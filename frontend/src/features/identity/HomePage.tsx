/** Início: quem entrou e em que empresa. As obras chegam na fase delas. */
import { Link } from 'react-router'
import { ROLE_NAMES } from '../../lib/messages'
import type { Me } from '../../lib/session'
import { Page } from '../../ui/Page'

export function HomePage({ me }: { me: Me }) {
  const company = me.organization
  const admin = company?.role === 'owner' || company?.role === 'admin'
  const office = admin || company?.role === 'manager'
  return (
    <Page title={`Olá, ${me.user.name.split(' ')[0]}`} description={company?.name}>
      {company ? (
        <>
          <p>Seu papel: {ROLE_NAMES[company.role]}</p>
          <div className="empty">
            <h2 className="text-title-3">Nenhuma obra ainda</h2>
            {office ? (
              <p>Comece pelo orçamento: quando o cliente aceita, ele vira a obra.</p>
            ) : (
              <p>Peça a quem cuida das obras para liberar o seu acesso.</p>
            )}
            <div className="form-actions">
              {office && (
                <Link className="button" to="/orcamentos/novo" viewTransition>
                  Criar orçamento
                </Link>
              )}
              {admin && (
                <Link className="button button-secondary" to="/pessoas" viewTransition>
                  Convidar a equipe
                </Link>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="empty">
          <h2 className="text-title-3">Você não está em nenhuma empresa</h2>
          <p>Peça um convite a um administrador, ou troque de empresa no menu da conta.</p>
        </div>
      )}
    </Page>
  )
}
