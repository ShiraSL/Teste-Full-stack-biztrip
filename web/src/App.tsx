import * as RadixTooltip from '@radix-ui/react-tooltip'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { ApiError } from './api/client'
import { ToastProvider } from './components/ToastProvider'
import { AuthProvider } from './features/auth/AuthProvider'
import { useAuth } from './features/auth/authContext'
import { CredentialsPage } from './pages/CredentialsPage'
import { LoginPage } from './pages/LoginPage'

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        // Repetir só ajuda em falhas do servidor; 401, 404 e 422 dariam o mesmo resultado.
        retry: (failures, error) => failures < 1 && error instanceof ApiError && error.status >= 500,
      },
    },
  })
}

function RequireAuth() {
  const { user } = useAuth()

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function App() {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <RadixTooltip.Provider delayDuration={300}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route path="/credentials" element={<CredentialsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/credentials" replace />} />
            </Routes>
          </RadixTooltip.Provider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  )
}
