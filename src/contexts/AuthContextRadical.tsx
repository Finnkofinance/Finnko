import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, fazerLogin, fazerCadastro, fazerLogout } from '../lib/supabase-radical'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  cadastro: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('🔄 Inicializando AuthProvider radical...')

    // Obter sessão inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('📊 Sessão inicial:', !!session)
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escutar mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('🔄 Auth state changed:', _event, !!session)
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      setError(null)
      setLoading(true)
      console.log('🔄 AuthProvider: Iniciando login...')
      
      await fazerLogin(email, password)
      console.log('✅ AuthProvider: Login bem-sucedido!')
      
    } catch (err) {
      console.error('❌ AuthProvider: Erro no login:', err)
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const cadastro = async (email: string, password: string) => {
    try {
      setError(null)
      setLoading(true)
      console.log('🔄 AuthProvider: Iniciando cadastro...')
      
      await fazerCadastro(email, password)
      console.log('✅ AuthProvider: Cadastro bem-sucedido!')
      
    } catch (err) {
      console.error('❌ AuthProvider: Erro no cadastro:', err)
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      setError(null)
      console.log('🔄 AuthProvider: Iniciando logout...')
      
      await fazerLogout()
      console.log('✅ AuthProvider: Logout bem-sucedido!')
      
    } catch (err) {
      console.error('❌ AuthProvider: Erro no logout:', err)
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
    }
  }

  const value = {
    user,
    session,
    loading,
    login,
    cadastro,
    logout,
    error,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}