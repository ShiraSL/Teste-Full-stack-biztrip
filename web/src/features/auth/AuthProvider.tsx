import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedListener } from '../../api/client'
import { login, logout } from '../../api/endpoints'
import { clearSession, readSession, saveSession } from '../../api/session'
import { useToast } from '../../components/toastContext'
import { AuthContext, type AuthApi } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(() => readSession()?.user ?? null)
  const queryClient = useQueryClient()
  const toast = useToast()

  const endSession = useCallback(() => {
    clearSession()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedListener(() => {
      endSession()
      toast.error('Sua sessão expirou. Entre novamente.')
    })

    return () => setUnauthorizedListener(null)
  }, [endSession, toast])

  const auth = useMemo<AuthApi>(
    () => ({
      user,
      signIn: async (credentials) => {
        const response = await login(credentials)
        saveSession({ token: response.token.value, user: response.user })
        setUser(response.user)
      },
      signOut: async () => {
        // Sair funciona mesmo sem a API: o token local é descartado de qualquer forma.
        await logout().catch(() => undefined)
        endSession()
      },
    }),
    [user, endSession],
  )

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}
