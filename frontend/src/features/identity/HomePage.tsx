/** Início: quem entrou e em que empresa. As obras chegam nas próximas fases. */
import { Link } from 'react-router'
import { ROLE_NAMES } from '../../lib/messages'
import type { Me } from '../../lib/session'
import { Page } from '../../ui/Page'

export function HomePage({ me }: { me: Me }) {
  const company = me.organization
  const admin = company?.role === 'owner' || company?.role === 'admin'
  return (
    <Page title={`Olá, ${me.user.name.split(' ')[0]}`} description={company?.name}>
      {company ? (
        <>
          <p>Seu papel: {ROLE_NAMES[company.role]}</p>
          <div className="empty">
            <h2 className="text-title-3">Nenhuma obra ainda</h2>
            <p>Obras e orçamentos chegam nas próximas fases.</p>
            {admin && (
              <Link className="button" to="/pessoas" viewTransition>
                Convidar a equipe
              </Link>
            )}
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
