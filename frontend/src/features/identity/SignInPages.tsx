/** Entrar e criar conta (RF-01, RF-02). */
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router'
import { call } from '../../lib/api/call'
import { api } from '../../lib/api/client'
import { useSubmit } from '../../lib/forms'
import { insidePath, useMe, useReplaceSession } from '../../lib/session'
import { AuthSheet } from '../../ui/AuthSheet'
import { Notice } from '../../ui/feedback'
import { Field } from '../../ui/Field'

/** Quem já entrou não vê estas telas: volta para onde queria ir. */
function useAlreadyIn() {
  const me = useMe()
  const location = useLocation()
  const from = (location.state as { from?: unknown } | null)?.from
  return me.data ? <Navigate to={insidePath(from)} replace /> : null
}

export function LoginPage() {
  const form = useForm({ defaultValues: { email: '', password: '' } })
  const replace = useReplaceSession()
  const alreadyIn = useAlreadyIn()
  const location = useLocation()
  const { submit, failure, sending } = useSubmit(form, async (body) => {
    replace(await call(api.POST('/api/v1/auth/login', { body })))
  })
  if (alreadyIn) return alreadyIn
  const errors = form.formState.errors

  return (
    <AuthSheet title="Entrar">
      <form className="form" onSubmit={submit} noValidate>
        {failure && <Notice tone="danger">{failure}</Notice>}
        <Field
          label="E-mail"
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <div className="form-actions">
          <button className="button" disabled={sending}>
            {sending ? 'Entrando…' : 'Entrar'}
          </button>
        </div>
      </form>
      <p className="auth-links">
        <Link to="/cadastrar" state={location.state}>
          Criar conta
        </Link>
        <Link to="/recuperar-senha">Esqueci a senha</Link>
      </p>
    </AuthSheet>
  )
}

export function SignupPage() {
  const form = useForm({
    defaultValues: { name: '', organization_name: '', email: '', password: '' },
  })
  const replace = useReplaceSession()
  const alreadyIn = useAlreadyIn()
  const { submit, failure, sending } = useSubmit(form, async (body) => {
    replace(await call(api.POST('/api/v1/auth/signup', { body })))
  })
  if (alreadyIn) return alreadyIn
  const errors = form.formState.errors

  return (
    <AuthSheet title="Criar conta">
      <form className="form" onSubmit={submit} noValidate>
        {failure && <Notice tone="danger">{failure}</Notice>}
        <Field
          label="Seu nome"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register('name')}
        />
        <Field
          label="Nome da empresa"
          autoComplete="organization"
          error={errors.organization_name?.message}
          {...form.register('organization_name')}
        />
        <Field
          label="E-mail"
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <Field
          label="Senha"
          type="password"
          autoComplete="new-password"
          hint="Pelo menos 12 caracteres. Uma frase funciona bem."
          error={errors.password?.message}
          {...form.register('password')}
        />
        <div className="form-actions">
          <button className="button" disabled={sending}>
            {sending ? 'Criando conta…' : 'Criar conta'}
          </button>
        </div>
      </form>
      <p className="auth-links">
        <Link to="/entrar">Já tenho conta</Link>
      </p>
    </AuthSheet>
  )
}
