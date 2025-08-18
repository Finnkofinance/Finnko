import { createClient } from '@supabase/supabase-js'

// ============= CONFIGURAÇÃO SUPABASE RADICAL =============
console.log('🚀 INICIANDO CONFIGURAÇÃO SUPABASE RADICAL...')

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// ============= VALIDAÇÕES CRÍTICAS =============
console.log('🔍 VERIFICANDO CONFIGURAÇÃO SUPABASE...')
console.log('URL encontrada:', !!supabaseUrl)
console.log('URL valor:', supabaseUrl)
console.log('Key encontrada:', !!supabaseAnonKey)
console.log('Key primeiros 30 chars:', supabaseAnonKey?.substring(0, 30))

// VALIDAÇÃO 1: Variáveis existem
if (!supabaseUrl || !supabaseAnonKey) {
  const erro = `❌ ERRO CRÍTICO: Variáveis não encontradas!
  URL: ${supabaseUrl || 'UNDEFINED'}
  Key: ${supabaseAnonKey ? 'EXISTE' : 'UNDEFINED'}`
  console.error(erro)
  alert(erro)
  throw new Error('Configuração Supabase não encontrada')
}

// VALIDAÇÃO 2: Formato da URL
if (!supabaseUrl.includes('.supabase.co')) {
  const erro = `❌ ERRO: URL inválida: ${supabaseUrl}`
  console.error(erro)
  alert(erro)
  throw new Error('URL deve conter .supabase.co')
}

// VALIDAÇÃO 3: Formato da chave
if (!supabaseAnonKey.startsWith('eyJ')) {
  const erro = `❌ ERRO: Chave inválida (deve começar com eyJ)`
  console.error(erro)
  alert(erro)
  throw new Error('Chave ANON inválida')
}

// ============= CRIAR CLIENTE =============
console.log('✅ Validações OK! Criando cliente Supabase...')

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// ============= TESTE DE CONEXÃO =============
const testarConexaoImediata = async () => {
  try {
    console.log('🔄 Testando conexão com Supabase...')
    
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('❌ Erro na conexão:', error)
      return false
    }
    
    console.log('✅ Conexão com Supabase estabelecida!')
    return true
    
  } catch (err) {
    console.error('❌ Erro crítico na conexão:', err)
    return false
  }
}

// ============= FUNÇÕES DE AUTH SIMPLIFICADAS =============

export const fazerLogin = async (email: string, password: string) => {
  try {
    console.log('🔄 Iniciando login simplificado...')
    console.log('Email:', email)
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    })
    
    console.log('📊 Resultado login:', { data: !!data, error: !!error })
    
    if (error) {
      console.error('❌ Erro específico:', error.message)
      throw new Error(error.message)
    }
    
    console.log('✅ Login bem-sucedido!')
    return data
    
  } catch (error) {
    console.error('❌ Erro no login:', error)
    throw error
  }
}

export const fazerCadastro = async (email: string, password: string, nome?: string) => {
  try {
    console.log('🔄 Iniciando cadastro simplificado...')
    console.log('Email:', email)
    
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { nome: nome || email.split('@')[0] }
      }
    })
    
    console.log('📊 Resultado cadastro:', { data: !!data, error: !!error })
    
    if (error) {
      console.error('❌ Erro específico:', error.message)
      throw new Error(error.message)
    }
    
    console.log('✅ Cadastro bem-sucedido!')
    return data
    
  } catch (error) {
    console.error('❌ Erro no cadastro:', error)
    throw error
  }
}

export const fazerLogout = async () => {
  try {
    console.log('🔄 Fazendo logout...')
    await supabase.auth.signOut()
    console.log('✅ Logout realizado!')
  } catch (error) {
    console.error('❌ Erro no logout:', error)
  }
}

// Executar teste imediatamente
if (typeof window !== 'undefined') {
  testarConexaoImediata()
}

console.log('✅ Cliente Supabase configurado com sucesso!')

// Types simplificados
export interface Database {
  public: {
    Tables: {
      categoria: {
        Row: {
          id: string
          user_id: string | null
          nome: string
          tipo: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          sistema: boolean
          orcamento_mensal: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          nome: string
          tipo: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          sistema?: boolean
          orcamento_mensal?: number | null
        }
        Update: {
          id?: string
          user_id?: string | null
          nome?: string
          tipo?: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          sistema?: boolean
          orcamento_mensal?: number | null
        }
      }
    }
  }
}

export type Categoria = Database['public']['Tables']['categoria']['Row']
export type CategoriaInsert = Database['public']['Tables']['categoria']['Insert']
export type CategoriaUpdate = Database['public']['Tables']['categoria']['Update']