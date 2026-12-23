import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { readSession } from '../api/session'
import { makeCredential, makePage } from '../test/fixtures'
import { renderApp } from '../test/renderApp'
import { API, server } from '../test/server'

function trackList(respond: (query: URLSearchParams) => ReturnType<typeof makePage>) {
  const queries: string[] = []
  server.use(
    http.get(`${API}/credentials`, ({ request }) => {
      const { searchParams } = new URL(request.url)
      queries.push(searchParams.toString())

      return HttpResponse.json(respond(searchParams))
    }),
  )

  return queries
}

describe('CredentialsPage', () => {
  it('mostra nome, fornecedor, serviço e situação de cada credencial', async () => {
    trackList(() =>
      makePage([
        makeCredential(),
        makeCredential({ credential_uuid: 'c2', description: 'Nova', service_type: 'cruzeiro', active: false }),
      ]),
    )
    renderApp()

    const active = within(await screen.findByRole('article', { name: 'Conta principal' }))
    expect(active.getByText('Hotel Prime')).toBeInTheDocument()
    expect(active.getByRole('img', { name: 'Hotel' })).toBeInTheDocument()
    expect(active.getByRole('switch')).toBeChecked()

    const inactive = within(screen.getByRole('article', { name: 'Nova' }))
    expect(inactive.getByRole('img', { name: 'cruzeiro' })).toBeInTheDocument()
    expect(inactive.getByText('Inativo')).toBeInTheDocument()
  })

  it('pagina e volta para a página 1 ao buscar', async () => {
    const queries = trackList((query) =>
      makePage([makeCredential({ description: `Página ${query.get('page')}` })], { last_page: 2 }),
    )
    const actor = renderApp()

    await screen.findByRole('article', { name: 'Página 1' })
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await actor.click(screen.getByRole('button', { name: 'Próximo' }))
    await screen.findByRole('article', { name: 'Página 2' })
    expect(screen.getByRole('button', { name: 'Próximo' })).toBeDisabled()

    await actor.type(screen.getByRole('searchbox', { name: 'Buscar credencial' }), 'conta')

    await waitFor(() => expect(queries.at(-1)).toBe('name=conta&page=1'))
    expect(queries.some((query) => query.includes('name=c&'))).toBe(false)
  })

  it('filtra por fornecedor e permite limpar os filtros', async () => {
    const queries = trackList((query) => makePage(query.has('provider') ? [] : [makeCredential()]))
    const actor = renderApp()
    await screen.findByRole('article')

    await actor.click(screen.getByRole('combobox', { name: 'Filtrar por fornecedor' }))
    await actor.click(await screen.findByRole('option', { name: 'Voa Brasil' }))

    expect(await screen.findByText('Nenhuma credencial encontrada')).toBeInTheDocument()
    expect(queries.at(-1)).toBe('provider=Voa+Brasil&page=1')

    await actor.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })

  it.each([
    { active: true, path: 'inactive', message: 'Credencial "Conta principal" inativada.' },
    { active: false, path: 'active', message: 'Credencial "Conta principal" ativada.' },
  ])('chama /$path ao usar o switch e avisa o resultado', async ({ active, path, message }) => {
    let current = active
    trackList(() => makePage([makeCredential({ active: current })]))
    server.use(
      http.patch(`${API}/credentials/credential-1/${path}`, () => {
        current = !current

        return new HttpResponse(null, { status: 204 })
      }),
    )
    const actor = renderApp()

    await actor.click(await screen.findByRole('switch'))

    expect(await screen.findByText(message)).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe(String(!active)))
  })

  it('mantém a situação e avisa quando a alteração falha', async () => {
    trackList(() => makePage([makeCredential()]))
    server.use(
      http.patch(`${API}/credentials/credential-1/inactive`, () =>
        HttpResponse.json({ message: 'Recurso não encontrado.' }, { status: 404 }),
      ),
    )
    const actor = renderApp()

    await actor.click(await screen.findByRole('switch'))

    expect(await screen.findByText('Recurso não encontrado.')).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('mostra o erro da listagem e tenta novamente', async () => {
    server.use(http.get(`${API}/credentials`, () => HttpResponse.error(), { once: true }))
    const actor = renderApp()

    await actor.click(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Nenhuma credencial cadastrada')).toBeInTheDocument()
  })

  it('volta ao login quando a sessão expira', async () => {
    server.use(
      http.get(`${API}/credentials`, () => HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 })),
    )
    renderApp()

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    expect(readSession()).toBeNull()
  })

  it('mostra um único aviso quando a sessão expira ao inativar', async () => {
    trackList(() => makePage([makeCredential()]))
    server.use(
      http.patch(`${API}/credentials/:uuid/inactive`, () =>
        HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 }),
      ),
    )
    const actor = renderApp()

    await actor.click(await screen.findByRole('switch'))

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    expect(screen.queryByText('Unauthenticated.')).not.toBeInTheDocument()
  })

  it('sai mesmo com a API fora do ar', async () => {
    server.use(http.post(`${API}/logout`, () => HttpResponse.error()))
    const actor = renderApp()

    await actor.click(screen.getByRole('button', { name: 'Sair' }))

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(readSession()).toBeNull()
  })
})
