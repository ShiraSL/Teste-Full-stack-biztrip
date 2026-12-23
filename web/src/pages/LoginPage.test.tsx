import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { readSession } from '../api/session'
import { user } from '../test/fixtures'
import { renderApp } from '../test/renderApp'
import { API, server } from '../test/server'

async function fillAndSubmit(actor: ReturnType<typeof renderApp>, password = 'password') {
  await actor.type(screen.getByLabelText('E-mail'), user.email)
  await actor.type(screen.getByLabelText('Senha'), password)
  await actor.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('LoginPage', () => {
  it('autentica, guarda a sessão e abre a listagem', async () => {
    let payload: unknown
    server.use(
      http.post(`${API}/login`, async ({ request }) => {
        payload = await request.json()

        return HttpResponse.json({ token: { type: 'Bearer', value: '1|abc', created_at: '' }, user })
      }),
    )
    const actor = renderApp({ authenticated: false })

    await fillAndSubmit(actor)

    expect(await screen.findByRole('heading', { name: 'Credenciais' })).toBeInTheDocument()
    expect(payload).toEqual({ email: user.email, password: 'password' })
    expect(readSession()?.token).toBe('1|abc')
    expect(screen.getByText('Login realizado com sucesso.')).toBeInTheDocument()
  })

  it('mostra a mensagem da API quando a senha está errada', async () => {
    server.use(
      http.post(`${API}/login`, () => HttpResponse.json({ message: 'Credenciais inválidas.' }, { status: 401 })),
    )
    const actor = renderApp({ authenticated: false })

    await fillAndSubmit(actor, 'errada')

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(readSession()).toBeNull()
  })

  it('valida os campos antes de chamar a API', async () => {
    const actor = renderApp({ authenticated: false })

    await actor.type(screen.getByLabelText('E-mail'), 'invalido')
    await actor.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Informe um e-mail válido.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
  })

  it('mostra e oculta a senha digitada sem enviar o formulário', async () => {
    const actor = renderApp({ authenticated: false })
    const password = screen.getByLabelText('Senha')
    await actor.type(password, 'password')
    expect(password).toHaveAttribute('type', 'password')

    await actor.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(password).toHaveAttribute('type', 'text')
    expect(password).toHaveValue('password')

    await actor.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(password).toHaveAttribute('type', 'password')
    expect(screen.queryByText('Informe seu e-mail.')).not.toBeInTheDocument()
  })

  it('avisa quando a API está fora do ar', async () => {
    server.use(http.post(`${API}/login`, () => HttpResponse.error()))
    const actor = renderApp({ authenticated: false })

    await fillAndSubmit(actor)

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar à API')
  })
})
