/** Início: quem entrou e em que empresa. O painel chega na fase dele. */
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
            <h2 className="text-title-3">
              {office ? 'Comece pelo orçamento' : 'As obras liberadas para você ficam em Obras'}
            </h2>
            {office && <p>Quando o cliente aceita, ele vira a obra.</p>}
            <div className="form-actions">
              {office && (
                <Link className="button" to="/orcamentos/novo" viewTransition>
                  Criar orçamento
                </Link>
              )}
              <Link className="button button-secondary" to="/obras" viewTransition>
                Ver as obras
              </Link>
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
