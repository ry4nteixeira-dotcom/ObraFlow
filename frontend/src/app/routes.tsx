/** Endereços. As telas são carregadas quando pedidas (RNF-15). */
import { Suspense, type ReactNode } from 'react'
import { Link, useOutletContext, type RouteObject } from 'react-router'
import type { Me } from '../lib/session'
import { AuthSheet } from '../ui/AuthSheet'
import { Loading } from '../ui/feedback'
import { NoAccess } from '../ui/Page'
import { AppLayout } from './AppLayout'
import { screenOf } from './screens'

const signIn = () => import('../features/identity/SignInPages')
const emailLinks = () => import('../features/identity/EmailLinkPages')
const LoginPage = screenOf(signIn, 'LoginPage')
const SignupPage = screenOf(signIn, 'SignupPage')
const ForgotPasswordPage = screenOf(emailLinks, 'ForgotPasswordPage')
const ResetPasswordPage = screenOf(emailLinks, 'ResetPasswordPage')
const VerifyEmailPage = screenOf(emailLinks, 'VerifyEmailPage')
const InvitationPage = screenOf(
  () => import('../features/identity/InvitationPage'),
  'InvitationPage',
)
const HomePage = screenOf(() => import('../features/identity/HomePage'), 'HomePage')
const PeoplePage = screenOf(() => import('../features/identity/PeoplePage'), 'PeoplePage')
const CompanyPage = screenOf(() => import('../features/identity/CompanyPage'), 'CompanyPage')

/** As telas de quem entrou, baixadas de antemão. */
export const insideScreens = [HomePage, PeoplePage, CompanyPage]

/** Enquanto a tela é baixada, o aviso fica numa folha branca, como o resto. */
function Waiting({ inside, children }: { inside?: boolean; children: ReactNode }) {
  const loading = inside ? (
    <main className="paper on-surface">
      <div>
        <Loading />
      </div>
    </main>
  ) : (
    <div className="auth">
      <main className="auth-sheet on-surface">
        <Loading />
      </main>
    </div>
  )
  return <Suspense fallback={loading}>{children}</Suspense>
}

/** A permissão é do servidor; aqui só se evita uma tela que daria 403. */
function AdminOnly({ children }: { children: (me: Me) => ReactNode }) {
  const me = useOutletContext<Me>()
  const role = me.organization?.role
  return role === 'owner' || role === 'admin' ? children(me) : <NoAccess />
}

function Home() {
  return <HomePage me={useOutletContext<Me>()} />
}

function NotFound() {
  return (
    <AuthSheet title="Página não encontrada">
      <p className="auth-links">
        <Link to="/" viewTransition>
          Ir para o início
        </Link>
      </p>
    </AuthSheet>
  )
}

const open = (path: string, element: ReactNode, inside?: boolean): RouteObject => ({
  path,
  element: <Waiting inside={inside}>{element}</Waiting>,
})

export const routes: RouteObject[] = [
  open('/entrar', <LoginPage />),
  open('/cadastrar', <SignupPage />),
  open('/recuperar-senha', <ForgotPasswordPage />),
  open('/redefinir-senha', <ResetPasswordPage />),
  open('/confirmar-email', <VerifyEmailPage />),
  open('/convite', <InvitationPage />),
  {
    element: <AppLayout />,
    children: [
      open('/', <Home />, true),
      open('/pessoas', <AdminOnly>{(me) => <PeoplePage me={me} />}</AdminOnly>, true),
      open('/empresa', <AdminOnly>{() => <CompanyPage />}</AdminOnly>, true),
    ],
  },
  { path: '*', element: <NotFound /> },
]
