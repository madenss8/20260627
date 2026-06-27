import { createContext, useContext, useState, type ReactNode } from 'react'

export interface AuthUser {
  username: string
  displayName: string
  role: string
}

interface AuthContextValue {
  user: AuthUser | null
  login: (username: string) => AuthUser
  logout: () => void
}

const STORAGE_KEY = 'demo_auth_user'
const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function readStored(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStored())

  const login = (username: string): AuthUser => {
    const next: AuthUser = {
      username,
      displayName: username === 'admin' ? '系统管理员' : username,
      role: '生产运营管理员',
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setUser(next)
    return next
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
