/** As telas, carregadas quando pedidas (RNF-15). */
export const screens = {
  signIn: () => import('../features/identity/SignInPages'),
  emailLinks: () => import('../features/identity/EmailLinkPages'),
  invitation: () => import('../features/identity/InvitationPage'),
  home: () => import('../features/identity/HomePage'),
  people: () => import('../features/identity/PeoplePage'),
  company: () => import('../features/identity/CompanyPage'),
}

const IDLE_MS = 1_000

/**
 * Baixa as telas de dentro depois que a atual assentou: assim a folha desliza até uma tela pronta, e
 * não até um "Carregando". Falhar aqui não importa, porque a tela é pedida de novo quando abrir.
 */
export function preloadInside(): () => void {
  const timer = setTimeout(() => {
    void Promise.allSettled([screens.home(), screens.people(), screens.company()])
  }, IDLE_MS)
  return () => clearTimeout(timer)
}
