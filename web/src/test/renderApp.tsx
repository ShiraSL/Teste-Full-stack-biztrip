import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { saveSession } from '../api/session'
import { App } from '../App'
import { user } from './fixtures'

export function renderApp({ path = '/credentials', authenticated = true } = {}) {
  if (authenticated) {
    saveSession({ token: 'token-1', user })
  }

  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>,
  )

  return userEvent.setup()
}
