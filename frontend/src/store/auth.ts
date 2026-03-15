import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { AuthResponse } from '../types'

interface AuthState {
  user: AuthResponse | null
  isLoading: boolean
}

type AuthAction =
  | { type: 'LOGIN'; payload: AuthResponse }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'INIT'; payload: AuthResponse | null }

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'INIT':
      return { user: action.payload, isLoading: false }
    case 'LOGIN':
      return { user: action.payload, isLoading: false }
    case 'LOGOUT':
      return { user: null, isLoading: false }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    default:
      return state
  }
}

interface AuthContextValue {
  user: AuthResponse | null
  isLoading: boolean
  login: (data: AuthResponse) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isLoading: true
  })

  useEffect(() => {
    const raw = localStorage.getItem('auth')
    if (raw) {
      try {
        const auth = JSON.parse(raw) as AuthResponse
        dispatch({ type: 'INIT', payload: auth })
      } catch {
        localStorage.removeItem('auth')
        dispatch({ type: 'INIT', payload: null })
      }
    } else {
      dispatch({ type: 'INIT', payload: null })
    }
  }, [])

  const login = (data: AuthResponse) => {
    localStorage.setItem('auth', JSON.stringify(data))
    dispatch({ type: 'LOGIN', payload: data })
  }

  const logout = () => {
    localStorage.removeItem('auth')
    dispatch({ type: 'LOGOUT' })
  }

  return React.createElement(
    AuthContext.Provider,
    { value: { user: state.user, isLoading: state.isLoading, login, logout } },
    children
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
