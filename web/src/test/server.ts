import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { makePage, providerParameters, providers } from './fixtures'

export const API = 'http://localhost:3000/api/v1'

export const server = setupServer(
  http.get(`${API}/providers`, () => HttpResponse.json({ data: providers })),
  http.get(`${API}/credentials/providers/:provider/parameters`, ({ params }) =>
    HttpResponse.json({ data: providerParameters[String(params.provider)] }),
  ),
  http.get(`${API}/credentials`, () => HttpResponse.json(makePage([]))),
)
