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
const ProposalPage = screenOf(() => import('../features/proposal/ProposalPage'), 'ProposalPage')
const HomePage = screenOf(() => import('../features/identity/HomePage'), 'HomePage')
const PeoplePage = screenOf(() => import('../features/identity/PeoplePage'), 'PeoplePage')
const CompanyPage = screenOf(() => import('../features/identity/CompanyPage'), 'CompanyPage')
const clientForm = () => import('../features/clients/ClientFormPage')
const ClientsPage = screenOf(() => import('../features/clients/ClientsPage'), 'ClientsPage')
const ClientPage = screenOf(() => import('../features/clients/ClientPage'), 'ClientPage')
const NewClientPage = screenOf(clientForm, 'NewClientPage')
const EditClientPage = screenOf(clientForm, 'EditClientPage')
const BudgetsPage = screenOf(() => import('../features/budgets/BudgetsPage'), 'BudgetsPage')
const NewBudgetPage = screenOf(() => import('../features/budgets/NewBudgetPage'), 'NewBudgetPage')
const EditorPage = screenOf(() => import('../features/budgets/EditorPage'), 'EditorPage')
const ProjectsPage = screenOf(() => import('../features/projects/ProjectsPage'), 'ProjectsPage')
const NewProjectPage = screenOf(
  () => import('../features/projects/NewProjectPage'),
  'NewProjectPage',
)
const ProjectLayout = screenOf(() => import('../features/projects/ProjectLayout'), 'ProjectLayout')
const Overview = screenOf(() => import('../features/projects/Overview'), 'Overview')
const StagesPage = screenOf(() => import('../features/projects/StagesPage'), 'StagesPage')
const AddendaPage = screenOf(() => import('../features/projects/AddendaPage'), 'AddendaPage')
const RequestsPage = screenOf(() => import('../features/projects/RequestsPage'), 'RequestsPage')
const AccessPage = screenOf(() => import('../features/projects/AccessPage'), 'AccessPage')
const EntriesPage = screenOf(() => import('../features/projects/EntriesPage'), 'EntriesPage')
const entryForm = () => import('../features/finance/EntryFormPage')
const AccountsPage = screenOf(() => import('../features/finance/AccountsPage'), 'AccountsPage')
const EntryPage = screenOf(() => import('../features/finance/EntryPage'), 'EntryPage')
const NewEntryPage = screenOf(entryForm, 'NewEntryPage')
const EditEntryPage = screenOf(entryForm, 'EditEntryPage')
const CashPage = screenOf(() => import('../features/finance/CashPage'), 'CashPage')

/** As telas de quem entrou, baixadas de antemão. */
export const insideScreens = [
  HomePage,
  ProjectsPage,
  ProjectLayout,
  Overview,
  StagesPage,
  AddendaPage,
  RequestsPage,
  AccessPage,
  NewProjectPage,
  EntriesPage,
  AccountsPage,
  EntryPage,
  NewEntryPage,
  CashPage,
  BudgetsPage,
  EditorPage,
  NewBudgetPage,
  ClientsPage,
  ClientPage,
  NewClientPage,
  PeoplePage,
  CompanyPage,
]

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

/** Clientes e orçamentos: todos, menos o campo. */
function OfficeOnly({ children }: { children: ReactNode }) {
  const role = useOutletContext<Me>().organization?.role
  return role && role !== 'field' ? children : <NoAccess />
}

function Home() {
  return <HomePage me={useOutletContext<Me>()} />
}

function Projects() {
  return <ProjectsPage me={useOutletContext<Me>()} />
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

const office = (path: string, element: ReactNode) =>
  open(path, <OfficeOnly>{element}</OfficeOnly>, true)

/** Uma seção da obra: a moldura dela já está na tela, então só a folha espera. */
const section = (path: string, element: ReactNode): RouteObject => ({
  ...(path ? { path } : { index: true }),
  element: <Suspense fallback={<Loading />}>{element}</Suspense>,
})

export const routes: RouteObject[] = [
  open('/entrar', <LoginPage />),
  open('/cadastrar', <SignupPage />),
  open('/recuperar-senha', <ForgotPasswordPage />),
  open('/redefinir-senha', <ResetPasswordPage />),
  open('/confirmar-email', <VerifyEmailPage />),
  open('/convite', <InvitationPage />),
  {
    path: '/proposta',
    element: (
      <Suspense fallback={null}>
        <ProposalPage />
      </Suspense>
    ),
  },
  {
    element: <AppLayout />,
    children: [
      open('/', <Home />, true),
      open('/pessoas', <AdminOnly>{(me) => <PeoplePage me={me} />}</AdminOnly>, true),
      open('/empresa', <AdminOnly>{() => <CompanyPage />}</AdminOnly>, true),
      office('/clientes', <ClientsPage />),
      office('/clientes/novo', <NewClientPage />),
      office('/clientes/:id', <ClientPage />),
      office('/clientes/:id/editar', <EditClientPage />),
      office('/orcamentos', <BudgetsPage />),
      office('/orcamentos/novo', <NewBudgetPage />),
      office('/orcamentos/:id', <EditorPage />),
      office('/financeiro', <AccountsPage key="payable" direction="payable" />),
      open(
        '/financeiro/receber',
        <AdminOnly>{() => <AccountsPage key="receivable" direction="receivable" />}</AdminOnly>,
        true,
      ),
      open('/financeiro/caixa', <AdminOnly>{() => <CashPage />}</AdminOnly>, true),
      office('/financeiro/nova', <NewEntryPage />),
      office('/financeiro/:id', <EntryPage />),
      office('/financeiro/:id/editar', <EditEntryPage />),
      open('/obras', <Projects />, true),
      office('/obras/nova', <NewProjectPage />),
      {
        path: '/obras/:id',
        element: (
          <Waiting inside>
            <ProjectLayout />
          </Waiting>
        ),
        children: [
          section('', <Overview />),
          section('etapas', <StagesPage />),
          section('lancamentos', <EntriesPage />),
          section('aditivos', <AddendaPage />),
          section('alteracoes', <RequestsPage />),
          section('acesso', <AccessPage />),
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
]
