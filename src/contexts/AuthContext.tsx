import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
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

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string) => {
    try {
      console.log('=== 🔄 INICIANDO PROCESSO DE CADASTRO ===')
      console.log('Email:', email)
      console.log('Password length:', password?.length)
      
      // 🧪 Pré-teste: Verificar se Supabase está funcionando
      console.log('🧪 Pré-teste: Verificando conexão Supabase...')
      const { data: preTest, error: preTestError } = await supabase.auth.getSession()
      
      if (preTestError) {
        console.error('❌ PRÉ-TESTE FALHOU:', preTestError.message)
        console.error('Detalhes completos:', preTestError)
        return { error: { ...preTestError, message: 'Erro de configuração. Verifique as credenciais do Supabase.' } }
      }
      console.log('✅ Pré-teste passou')
      
      // 🔄 Tentar cadastro
      console.log('🔄 Executando signUp...')
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            nome: email.split('@')[0] // Nome baseado no email
          }
        }
      })
      
      if (error) {
        console.error('❌ ERRO NO CADASTRO:', error.message)
        console.error('Error code:', error.status)
        console.error('Error details:', error)
        
        // Diagnóstico específico do erro
        if (error.message.includes('Invalid API key')) {
          console.error('🚨 DIAGNÓSTICO: Chave API inválida!')
          console.error('- Verificar VITE_SUPABASE_ANON_KEY no .env.local')
          console.error('- Verificar se servidor foi reiniciado')
          console.error('- Verificar se chave está correta no Supabase Dashboard')
          return { error: { ...error, message: 'Erro de configuração. Verifique as credenciais do Supabase.' } }
        }
        
        if (error.message.includes('User already registered')) {
          return { error: { ...error, message: 'Este email já está cadastrado. Tente fazer login.' } }
        }
        
        return { error }
      }
      
      console.log('✅ CADASTRO BEM-SUCEDIDO!')
      console.log('User ID:', data.user?.id)
      console.log('User email:', data.user?.email)
      console.log('Session:', !!data.session)
      
      return { error: null }
    } catch (err) {
      console.error('💥 ERRO CRÍTICO NO CADASTRO:', err)
      console.error('Stack trace:', err instanceof Error ? err.stack : 'No stack')
      return { error: { message: `Erro crítico: ${err}` } as AuthError }
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      console.log('=== 🔄 INICIANDO PROCESSO DE LOGIN ===')
      console.log('Email:', email)
      console.log('Password length:', password?.length)
      
      // 🧪 Pré-teste: Verificar se Supabase está funcionando
      console.log('🧪 Pré-teste: Verificando conexão Supabase...')
      const { data: preTest, error: preTestError } = await supabase.auth.getSession()
      
      if (preTestError) {
        console.error('❌ PRÉ-TESTE FALHOU:', preTestError.message)
        console.error('Detalhes completos:', preTestError)
        return { error: { ...preTestError, message: 'Erro de configuração. Verifique as credenciais do Supabase.' } }
      }
      console.log('✅ Pré-teste passou')
      
      // 🔄 Tentar login
      console.log('🔄 Executando signInWithPassword...')
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      })
      
      if (error) {
        console.error('❌ ERRO NO LOGIN:', error.message)
        console.error('Error code:', error.status)
        console.error('Error details:', error)
        
        // Diagnóstico específico do erro
        if (error.message.includes('Invalid API key')) {
          console.error('🚨 DIAGNÓSTICO: Chave API inválida!')
          console.error('- Verificar VITE_SUPABASE_ANON_KEY no .env.local')
          console.error('- Verificar se servidor foi reiniciado')
          console.error('- Verificar se chave está correta no Supabase Dashboard')
          return { error: { ...error, message: 'Erro de configuração. Verifique as credenciais do Supabase.' } }
        }
        
        if (error.message.includes('Invalid login credentials')) {
          return { error: { ...error, message: 'Email ou senha incorretos' } }
        }
        
        if (error.message.includes('Email not confirmed')) {
          return { error: { ...error, message: 'Verifique seu email para confirmar a conta' } }
        }
        
        return { error }
      }
      
      console.log('✅ LOGIN BEM-SUCEDIDO!')
      console.log('User ID:', data.user?.id)
      console.log('User email:', data.user?.email)
      console.log('Session:', !!data.session)
      
      return { error: null }
    } catch (err) {
      console.error('💥 ERRO CRÍTICO NO LOGIN:', err)
      console.error('Stack trace:', err instanceof Error ? err.stack : 'No stack')
      return { error: { message: `Erro crítico: ${err}` } as AuthError }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    return { error }
  }

  const value = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}