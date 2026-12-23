import { createContext, useContext } from 'react'
import type { User } from '../../api/types'

export interface AuthApi {
  user: User | null
  signIn: (credentials: { email: string; password: string }) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthApi | null>(null)

export function useAuth(): AuthApi {
  const auth = useContext(AuthContext)

  if (!auth) {
    throw new Error('useAuth precisa estar dentro de AuthProvider')
  }

  return auth
}
