/** Entrar e criar conta (RF-01, RF-02). */
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router'
import { call } from '../../lib/api/call'
import { api } from '../../lib/api/client'
import { useSubmit } from '../../lib/forms'
import { insidePath, useMe, useReplaceSession } from '../../lib/session'
import { AuthSheet } from '../../ui/AuthSheet'
import { Notice } from '../../ui/feedback'
import { Field } from '../../ui/Field'

/** Quem já entrou volta para onde queria ir, e a folha do formulário cresce até a do app. */
function useLeaveWhenIn() {
  const inside = Boolean(useMe().data)
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: unknown } | null)?.from
  useEffect(() => {
    if (inside) void navigate(insidePath(from), { replace: true, viewTransition: true })
  }, [inside, navigate, from])
}

export function LoginPage() {
  const form = useForm({ defaultValues: { email: '', password: '' } })
  const replace = useReplaceSession()
  const location = useLocation()
  useLeaveWhenIn()
  const { submit, failure, sending } = useSubmit(form, async (body) => {
    replace(await call(api.POST('/api/v1/auth/login', { body })))
  })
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
        <Link to="/cadastrar" state={location.state} viewTransition>
          Criar conta
        </Link>
        <Link to="/recuperar-senha" viewTransition>
          Esqueci a senha
        </Link>
      </p>
    </AuthSheet>
  )
}

export function SignupPage() {
  const form = useForm({
    defaultValues: { name: '', organization_name: '', email: '', password: '' },
  })
  const replace = useReplaceSession()
  useLeaveWhenIn()
  const { submit, failure, sending } = useSubmit(form, async (body) => {
    replace(await call(api.POST('/api/v1/auth/signup', { body })))
  })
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
        <Link to="/entrar" viewTransition>
          Já tenho conta
        </Link>
      </p>
    </AuthSheet>
  )
}
