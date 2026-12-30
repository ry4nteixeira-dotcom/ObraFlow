/** A moldura de quem está dentro: barra de cima, menu da conta e, no celular, barra inferior. */
import { useEffect, useState } from 'react'
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigate,
} from 'react-router'
import { call, SESSION_ENDED, sessionEvents } from '../lib/api/call'
import { api } from '../lib/api/client'
import { messageFor, ROLE_NAMES } from '../lib/messages'
import { useMe, useReplaceSession, type Me } from '../lib/session'
import { AuthSheet } from '../ui/AuthSheet'
import { Failure, Loading, Notice } from '../ui/feedback'
import { Icon, type IconName } from '../ui/icons'

const hideMenu = () => document.getElementById('conta')?.hidePopover?.()

function destinations(me: Me): { to: string; label: string; icon: IconName }[] {
  const role = me.organization?.role
  const admin = role === 'owner' || role === 'admin'
  return [
    { to: '/', label: 'Início', icon: 'inicio' },
    ...(admin
      ? ([
          { to: '/pessoas', label: 'Pessoas', icon: 'pessoas' },
          { to: '/empresa', label: 'Empresa', icon: 'empresa' },
        ] as const)
      : []),
  ]
}

export function AppLayout() {
  const me = useMe()
  const location = useLocation()

  if (me.data === null) {
    return <Navigate to="/entrar" state={{ from: location.pathname + location.hash }} replace />
  }
  if (!me.data) {
    return (
      <AuthSheet title="ObraFlux">
        {me.isError && !me.isFetching ? (
          <Failure error={me.error} retry={() => void me.refetch()} />
        ) : (
          <Loading />
        )}
      </AuthSheet>
    )
  }
  return <Shell me={me.data} />
}

function Shell({ me }: { me: Me }) {
  const replace = useReplaceSession()
  const navigate = useNavigate()
  const [failure, setFailure] = useState<string | null>(null)
  // o menu é um só e nasce de onde foi chamado: do alto ou da barra de baixo, perto do polegar
  const [fromBottom, setFromBottom] = useState(false)
  const links = destinations(me)

  // a sessão acabou com a tela aberta: volta para a entrada, sem nada no cache
  useEffect(() => {
    const leave = () => replace(null)
    sessionEvents.addEventListener(SESSION_ENDED, leave)
    return () => sessionEvents.removeEventListener(SESSION_ENDED, leave)
  }, [replace])

  async function run(action: () => Promise<Me | null>) {
    setFailure(null)
    hideMenu()
    try {
      replace(await action())
      await navigate('/')
    } catch (error) {
      setFailure(messageFor(error))
    }
  }

  const signOut = () =>
    run(async () => {
      await call(api.POST('/api/v1/auth/logout'))
      return null
    })

  const switchTo = (organization_id: string) =>
    run(() => call(api.POST('/api/v1/me/active-organization', { body: { organization_id } })))

  return (
    <div className="app">
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="app-top on-frame">
        <Link className="brand" to="/" viewTransition>
          ObraFlux
        </Link>
        <nav className="app-nav" aria-label="Principal">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end viewTransition>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          className="account-button"
          popoverTarget="conta"
          onClick={() => setFromBottom(false)}
        >
          {me.user.name}
          <small>{me.organization?.name ?? 'Sem empresa'}</small>
        </button>
        <nav
          id="conta"
          popover="auto"
          className={fromBottom ? 'menu is-bottom on-surface' : 'menu on-surface'}
          aria-label="Conta"
        >
          {me.organizations.length > 1 && (
            <>
              <p className="menu-title">Trocar de empresa</p>
              {me.organizations.map((company) => (
                <button
                  key={company.id}
                  type="button"
                  aria-current={company.id === me.organization?.id ? 'true' : undefined}
                  onClick={() => void switchTo(company.id)}
                >
                  <span>{company.name}</span>
                  <span className="hint">{ROLE_NAMES[company.role]}</span>
                </button>
              ))}
            </>
          )}
          <button type="button" onClick={() => void signOut()}>
            Sair
          </button>
        </nav>
      </header>
      {failure && <Notice tone="danger">{failure}</Notice>}
      {/* tela nova começa do topo; voltar devolve o lugar em que a pessoa estava */}
      <ScrollRestoration />
      {/* a chave descarta o estado das telas ao trocar de empresa (RF-04) */}
      <Outlet key={me.organization?.id ?? 'none'} context={me} />
      <nav className="app-bottom" aria-label="Atalhos">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end viewTransition>
            <Icon name={link.icon} />
            <span>{link.label}</span>
          </NavLink>
        ))}
        <button type="button" popoverTarget="conta" onClick={() => setFromBottom(true)}>
          <Icon name="conta" />
          <span>Conta</span>
        </button>
      </nav>
    </div>
  )
}
