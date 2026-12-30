/** Os textos de docs/telas/textos.md. A tela escolhe pelo `code` da API. */
import { ApiError } from './api/call'
import type { components } from './api/schema'

export type Role = components['schemas']['OrganizationRef']['role']

export const ROLE_NAMES: Record<Role, string> = {
  owner: 'Proprietário',
  admin: 'Administrador',
  manager: 'Gestor',
  field: 'Campo',
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha não conferem.',
  email_in_use: 'Já existe uma conta com este e-mail. Entre ou redefina a senha.',
  invalid_token: 'Este link não vale mais. Peça um novo.',
  login_required: 'Este e-mail já tem conta. Entre para aceitar o convite.',
  email_mismatch: 'O convite é de outro e-mail. Saia e entre com o e-mail convidado.',
  email_not_verified: 'Confirme seu e-mail antes de convidar pessoas.',
  already_member: 'Esta pessoa já faz parte da empresa.',
  invitation_pending:
    'Já há um convite esperando este e-mail. Cancele o anterior para enviar outro.',
  owner_protected: 'O proprietário só muda pela passagem de propriedade.',
  self_change: 'Você não pode mudar o próprio acesso.',
  forbidden: 'Você não tem acesso a esta ação. Peça a um administrador.',
  not_found: 'Não encontramos o que você pediu.',
  too_many_attempts: 'Muitas tentativas. Espere um pouco e tente de novo.',
  email_quota: 'A empresa já enviou o máximo de e-mails de hoje. Tente amanhã.',
  busy: 'Outra ação está alterando este registro. Tente de novo.',
  validation_error: 'Confira os campos marcados.',
}

export function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    const known = MESSAGES[error.code]
    if (known) return known
    const code = error.requestId ? ` Código ${error.requestId}.` : ''
    return `Não foi possível concluir. Confira a conexão e tente de novo.${code}`
  }
  return 'Não foi possível concluir. Tente de novo.'
}

export function fieldMessage(field: string, code: string): string {
  if (code === 'common_password') return 'Esta senha é muito usada. Escolha outra.'
  if (code === 'string_too_long') return 'Texto longo demais.'
  if (field === 'password' && (code === 'string_too_short' || code === 'missing')) {
    return 'Use pelo menos 12 caracteres.'
  }
  if (field === 'email') return 'Escreva o e-mail completo, como nome@empresa.com.br.'
  if (code === 'string_too_short' || code === 'missing') return 'Preencha este campo.'
  return 'Confira este campo.'
}
