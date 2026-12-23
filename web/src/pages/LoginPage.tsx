import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { Navigate } from 'react-router-dom'
import { object, string } from 'yup'
import { ApiError, errorMessage } from '../api/client'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Input } from '../components/Input'
import { PasswordInput } from '../components/PasswordInput'
import { useToast } from '../components/toastContext'
import { useAuth } from '../features/auth/authContext'
import { styled } from '../styles/theme'

const Page = styled('main', {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: '$4',
})

const Card = styled('form', {
  display: 'flex',
  flexDirection: 'column',
  gap: '$6',
  width: '100%',
  maxWidth: 420,
  padding: '$8 $7',
  borderRadius: '$lg',
  backgroundColor: '$surface',
  boxShadow: '$card',

  '& h1': { fontSize: '$lg', fontWeight: '$bold' },
  '& header p': { marginTop: '$1', color: '$textStrong', fontSize: '$sm' },
})

const FormError = styled('p', {
  padding: '$3',
  borderRadius: '$md',
  color: '$danger',
  backgroundColor: '$dangerSoft',
  fontSize: '$sm',
})

const schema = object({
  email: string().trim().required('Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: string().required('Informe sua senha.'),
})

export function LoginPage() {
  const { user, signIn } = useAuth()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema), defaultValues: { email: '', password: '' } })

  if (user) {
    return <Navigate to="/credentials" replace />
  }

  const submit = handleSubmit(async (values) => {
    try {
      await signIn(values)
      toast.success('Login realizado com sucesso.')
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? error.errors : {}

      for (const field of ['email', 'password'] as const) {
        const message = fieldErrors[field]?.[0]

        if (message) {
          setError(field, { message })
        }
      }

      setError('root', { message: errorMessage(error) })
    }
  })

  return (
    <Page>
      <Card onSubmit={submit} noValidate>
        <header>
          <h1>Biztrip</h1>
          <p>Entre para gerenciar as credenciais dos fornecedores.</p>
        </header>
        {errors.root && <FormError role="alert">{errors.root.message}</FormError>}
        <Field id="email" label="E-mail" error={errors.email?.message}>
          {(control) => <Input {...control} type="email" autoComplete="username" {...register('email')} />}
        </Field>
        <Field id="password" label="Senha" error={errors.password?.message}>
          {(control) => (
            <PasswordInput
              {...control}
              fieldName="senha"
              autoComplete="current-password"
              {...register('password')}
            />
          )}
        </Field>
        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </Card>
    </Page>
  )
}
