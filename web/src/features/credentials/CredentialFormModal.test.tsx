import { screen, waitFor, within } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { hotelParameters, makeCredential, makePage, makeProvider } from '../../test/fixtures'
import { renderApp } from '../../test/renderApp'
import { API, server } from '../../test/server'

type Actor = ReturnType<typeof renderApp>

async function choose(actor: Actor, field: string, option: string) {
  await actor.click(screen.getByRole('combobox', { name: field }))
  await actor.click(await screen.findByRole('option', { name: option }))
}

async function openCreateForm() {
  const actor = renderApp()
  await actor.click(screen.getByRole('button', { name: 'Nova credencial' }))
  await screen.findByRole('dialog', { name: 'Nova credencial' })
  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Fornecedor' })).toBeEnabled())

  return actor
}

const storedCredential = makeCredential({
  provider: makeProvider({ uuid: 'provider-hotel', name: 'Hotel Prime' }),
  credential_values: [
    { uuid: 'value-key', name: 'API Key', value: 'chave-antiga', parameter: hotelParameters.apiKey },
    { uuid: 'value-secret', name: 'Secret', value: '••••••••', parameter: hotelParameters.secret },
    { uuid: 'value-url', name: 'URL de callback', value: null, parameter: hotelParameters.callback },
  ],
})

async function openEditForm() {
  const payloads: unknown[] = []
  server.use(
    http.get(`${API}/credentials`, () => HttpResponse.json(makePage([storedCredential]))),
    http.put(`${API}/credentials/credential-1`, async ({ request }) => {
      payloads.push(await request.json())

      return HttpResponse.json(storedCredential)
    }),
  )
  const actor = renderApp()
  await actor.click(await screen.findByRole('button', { name: 'Editar Conta principal' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled())

  return { actor, payloads }
}

describe('CredentialFormModal: sessão expirada', () => {
  it('mostra um único aviso ao salvar', async () => {
    const { actor } = await openEditForm()
    server.use(
      http.put(`${API}/credentials/credential-1`, () =>
        HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
      ),
    )

    await actor.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    expect(screen.queryByText('Unauthenticated.')).not.toBeInTheDocument()
  })
})

describe('CredentialFormModal: criação', () => {
  it('troca os campos conforme o fornecedor e descarta os valores anteriores', async () => {
    const actor = await openCreateForm()

    await choose(actor, 'Fornecedor', 'Voa Brasil')
    await actor.type(await screen.findByLabelText('Usuário'), 'agencia')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText('Código da agência')).toBeInTheDocument()

    await choose(actor, 'Fornecedor', 'Hotel Prime')
    expect(await screen.findByLabelText('API Key')).toHaveValue('')
    expect(screen.getByLabelText('Secret')).toBeInTheDocument()
    expect(screen.getByLabelText('URL de callback')).toHaveAttribute('type', 'url')
    expect(screen.queryByLabelText('Usuário')).not.toBeInTheDocument()

    await choose(actor, 'Fornecedor', 'Voa Brasil')
    expect(await screen.findByLabelText('Usuário')).toHaveValue('')
  })

  it('bloqueia o envio e explica cada campo inválido', async () => {
    const actor = await openCreateForm()
    await choose(actor, 'Fornecedor', 'Voa Brasil')
    await actor.type(await screen.findByLabelText('Código da agência'), 'abc')

    await actor.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByText('Informe o nome da credencial.')).toBeInTheDocument()
    expect(screen.getByText('Selecione o tipo de serviço.')).toBeInTheDocument()
    expect(screen.getByText('O campo Usuário é obrigatório.')).toBeInTheDocument()
    expect(screen.getByText('O campo Código da agência deve ser um número válido.')).toBeInTheDocument()
  })

  it('envia `parameters`, avisa o sucesso e fecha', async () => {
    let payload: unknown
    server.use(
      http.post(`${API}/credentials/providers/provider-hotel`, async ({ request }) => {
        payload = await request.json()

        return HttpResponse.json(makeCredential({ description: 'Conta nova' }), { status: 201 })
      }),
    )
    const actor = await openCreateForm()
    await choose(actor, 'Fornecedor', 'Hotel Prime')
    await actor.type(screen.getByLabelText('Nome da credencial'), 'Conta nova')
    await choose(actor, 'Tipo de serviço', 'Hotel')
    await actor.type(await screen.findByLabelText('API Key'), 'chave')
    await actor.type(screen.getByLabelText('Secret'), 'segredo')

    await actor.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByText('Credencial "Conta nova" criada.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(payload).toEqual({
      description: 'Conta nova',
      service_type: 'hotel',
      parameters: [
        { credential_parameter_uuid: 'hotel-key', value: 'chave' },
        { credential_parameter_uuid: 'hotel-secret', value: 'segredo' },
        { credential_parameter_uuid: 'hotel-url', value: null },
      ],
    })
  })

  it('avisa quando os campos do fornecedor não carregam e tenta de novo', async () => {
    server.use(
      http.get(`${API}/credentials/providers/provider-hotel/parameters`, () => HttpResponse.error(), { once: true }),
    )
    const actor = await openCreateForm()
    await choose(actor, 'Fornecedor', 'Hotel Prime')

    await screen.findByText('Não foi possível carregar os campos do fornecedor')
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeDisabled()

    await actor.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByLabelText('API Key')).toBeInTheDocument()
  })
})

describe('CredentialFormModal: edição', () => {
  it('preenche os valores, trava o fornecedor e não envia o segredo intocado', async () => {
    const { actor, payloads } = await openEditForm()

    expect(screen.getByRole('combobox', { name: 'Fornecedor' })).toBeDisabled()
    expect(screen.getByLabelText('Secret')).toHaveValue('')
    expect(screen.getByLabelText('Secret')).toHaveAttribute('placeholder', '••••••••')

    await actor.clear(screen.getByLabelText('API Key'))
    await actor.type(screen.getByLabelText('API Key'), 'chave-nova')
    await actor.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Credencial "Conta principal" atualizada.')).toBeInTheDocument()
    expect(payloads).toEqual([
      {
        description: 'Conta principal',
        service_type: 'hotel',
        credentials: [
          { uuid: 'value-key', value: 'chave-nova' },
          { uuid: 'value-url', value: null },
        ],
      },
    ])
  })

  it('só oferece mostrar o segredo salvo quando há um novo valor digitado', async () => {
    const { actor } = await openEditForm()
    const secret = screen.getByLabelText('Secret')
    expect(screen.queryByRole('button', { name: 'Mostrar Secret' })).not.toBeInTheDocument()

    await actor.type(secret, 'segredo-novo')
    await actor.click(screen.getByRole('button', { name: 'Mostrar Secret' }))
    expect(secret).toHaveAttribute('type', 'text')

    await actor.clear(secret)
    expect(screen.queryByRole('button', { name: 'Ocultar Secret' })).not.toBeInTheDocument()
  })

  it('envia o segredo quando ele é alterado', async () => {
    const { actor, payloads } = await openEditForm()

    await actor.type(screen.getByLabelText('Secret'), 'segredo-novo')
    await actor.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => expect(payloads).toHaveLength(1))
    expect(payloads[0]).toMatchObject({
      credentials: expect.arrayContaining([{ uuid: 'value-secret', value: 'segredo-novo' }]),
    })
  })

  it('mostra o erro 422 da API no campo certo e mantém o modal aberto', async () => {
    const { actor } = await openEditForm()
    server.use(
      http.put(`${API}/credentials/credential-1`, () =>
        HttpResponse.json(
          {
            message: 'Os dados informados são inválidos.',
            errors: { 'credentials.1.value': ['A URL foi recusada pela API.'] },
          },
          { status: 422 },
        ),
      ),
    )

    await actor.type(screen.getByLabelText('URL de callback'), 'https://example.com')
    await actor.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('A URL foi recusada pela API.')).toBeInTheDocument()
    expect(screen.getByLabelText('URL de callback')).toBeInvalid()
    expect(screen.getByLabelText('API Key')).toBeValid()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('reabre com os valores salvos mesmo antes de a lista ser atualizada', async () => {
    const { actor } = await openEditForm()
    const updated = {
      ...storedCredential,
      credential_values: storedCredential.credential_values.map((item) =>
        item.uuid === 'value-key' ? { ...item, value: 'chave-nova' } : item,
      ),
    }
    server.use(
      http.put(`${API}/credentials/credential-1`, () => HttpResponse.json(updated)),
      http.get(`${API}/credentials`, async () => {
        await delay('infinite')

        return HttpResponse.json(makePage([updated]))
      }),
    )

    await actor.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await actor.click(screen.getByRole('button', { name: 'Editar Conta principal' }))

    expect(await screen.findByLabelText('API Key')).toHaveValue('chave-nova')
  })
})
