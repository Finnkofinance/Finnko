import { createClient } from '@supabase/supabase-js'

// 🚨 CONFIGURAÇÃO CRÍTICA - DEBUG EXTREMO
console.log('=== 🔧 CONFIGURAÇÃO SUPABASE DEBUG EXTREMO ===')

// Obter variáveis de ambiente com verificação detalhada
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 🔍 DEBUG DETALHADO
console.log('🔍 ANÁLISE DETALHADA DAS VARIÁVEIS:')
console.log('- URL completa:', supabaseUrl)
console.log('- URL length:', supabaseUrl?.length)
console.log('- URL type:', typeof supabaseUrl)
console.log('- URL includes supabase.co:', supabaseUrl?.includes('supabase.co'))
console.log('- Key existe:', !!supabaseAnonKey)
console.log('- Key length:', supabaseAnonKey?.length)
console.log('- Key type:', typeof supabaseAnonKey)
console.log('- Key primeiros 30 chars:', supabaseAnonKey?.substring(0, 30))
console.log('- Key últimos 10 chars:', supabaseAnonKey?.substring(-10))

// 🔍 VERIFICAR SE VARIÁVEIS ESTÃO VAZIAS OU COM PROBLEMAS
if (supabaseUrl === 'undefined' || supabaseUrl === 'null') {
  console.error('❌ URL é string "undefined" ou "null"')
}
if (supabaseAnonKey === 'undefined' || supabaseAnonKey === 'null') {
  console.error('❌ Key é string "undefined" ou "null"')
}

// ✅ VALIDAÇÃO CRÍTICA EXPANDIDA
if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.trim() === '' || supabaseAnonKey.trim() === '') {
  console.error('❌ ERRO CRÍTICO: Variáveis do Supabase não configuradas adequadamente!')
  console.error('DEBUGGING COMPLETO:')
  console.error('- VITE_SUPABASE_URL value:', JSON.stringify(supabaseUrl))
  console.error('- VITE_SUPABASE_ANON_KEY value:', supabaseAnonKey ? 'EXISTS' : 'UNDEFINED')
  console.error('- Todas as env vars:', Object.keys(import.meta.env).filter(k => k.includes('SUPABASE')))
  throw new Error('🚨 CONFIGURAÇÃO SUPABASE INVÁLIDA: Verifique o arquivo .env.local na raiz do projeto')
}

// ✅ VALIDAÇÃO DE FORMATO EXPANDIDA
const urlTrimmed = supabaseUrl.trim()
const keyTrimmed = supabaseAnonKey.trim()

if (!urlTrimmed.includes('supabase.co')) {
  console.error('❌ URL do Supabase com formato inválido:', urlTrimmed)
  console.error('- Deve terminar com .supabase.co')
  console.error('- URL atual:', urlTrimmed)
  throw new Error('🚨 URL SUPABASE INVÁLIDA: Deve terminar com .supabase.co')
}

if (!keyTrimmed.startsWith('eyJ')) {
  console.error('❌ Chave anon do Supabase com formato inválido')
  console.error('- Deve começar com eyJ (JWT token)')
  console.error('- Primeiros chars atuais:', keyTrimmed.substring(0, 10))
  throw new Error('🚨 CHAVE SUPABASE INVÁLIDA: Deve começar com eyJ (JWT token)')
}

console.log('✅ VALIDAÇÃO SUPABASE: Todas as verificações passaram!')

// 🚀 Criar cliente Supabase com configuração otimizada
export const supabase = createClient(urlTrimmed, keyTrimmed, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    debug: true // Ativar debug do Supabase
  },
  global: {
    headers: {
      'X-Client-Info': 'finnko-app@1.0.0'
    }
  }
})

// 🧪 Função para testar conexão com diagnóstico completo
export const testarConexaoSupabase = async (): Promise<boolean> => {
  try {
    console.log('🧪 INICIANDO TESTE DE CONEXÃO SUPABASE...')
    
    // Teste 1: Verificar se o cliente foi criado
    if (!supabase) {
      console.error('❌ Cliente Supabase não foi criado')
      return false
    }
    console.log('✅ Cliente Supabase criado com sucesso')

    // Teste 2: Testar getSession
    console.log('🔄 Testando getSession...')
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      console.error('❌ Erro no getSession:', sessionError.message)
      console.error('Detalhes:', sessionError)
      return false
    }
    console.log('✅ getSession funcionou:', !!sessionData.session)

    // Teste 3: Testar API REST
    console.log('🔄 Testando API REST...')
    try {
      const { data: healthData, error: healthError } = await supabase
        .from('categoria')
        .select('count')
        .limit(1)
      
      if (healthError) {
        console.warn('⚠️ Erro no teste REST (pode ser normal se tabela não existir):', healthError.message)
      } else {
        console.log('✅ API REST respondeu')
      }
    } catch (restErr) {
      console.warn('⚠️ Erro no teste REST:', restErr)
    }

    console.log('✅ CONEXÃO SUPABASE TESTADA COM SUCESSO!')
    return true
    
  } catch (err) {
    console.error('💥 ERRO CRÍTICO NO TESTE DE CONEXÃO:', err)
    console.error('Stack trace:', err instanceof Error ? err.stack : 'No stack')
    return false
  }
}

// 🔄 Testar conexão automaticamente com retry
if (typeof window !== 'undefined') {
  console.log('🔄 Iniciando teste automático de conexão...')
  
  testarConexaoSupabase().then(success => {
    if (!success) {
      console.error('💥 FALHA NA CONEXÃO INICIAL COM SUPABASE')
      console.error('🔧 VERIFICAÇÕES NECESSÁRIAS:')
      console.error('1. Arquivo .env.local existe na raiz do projeto?')
      console.error('2. Servidor foi reiniciado após mudanças no .env?')
      console.error('3. Credenciais estão corretas no Supabase Dashboard?')
      console.error('4. Projeto Supabase está ativo?')
      
      // Retry após 2 segundos
      setTimeout(async () => {
        console.log('🔄 Tentando reconectar...')
        const retrySuccess = await testarConexaoSupabase()
        if (!retrySuccess) {
          console.error('💥 RETRY TAMBÉM FALHOU - VERIFICAR CONFIGURAÇÃO URGENTEMENTE')
        }
      }, 2000)
    } else {
      console.log('🎉 SISTEMA SUPABASE INICIALIZADO COM SUCESSO!')
    }
  }).catch(err => {
    console.error('💥 ERRO NO TESTE AUTOMÁTICO:', err)
  })
}

// Types for database tables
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
      conta_bancaria: {
        Row: {
          id: string
          user_id: string
          nome: string
          saldo_inicial: number
          data_inicial: string
          ativo: boolean
          cor: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          nome: string
          saldo_inicial: number
          data_inicial: string
          ativo?: boolean
          cor?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          nome?: string
          saldo_inicial?: number
          data_inicial?: string
          ativo?: boolean
          cor?: string | null
        }
      }
      transacao_banco: {
        Row: {
          id: string
          user_id: string
          conta_id: string
          categoria_id: string
          data: string
          valor: number
          tipo: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          descricao: string
          previsto: boolean
          realizado: boolean
          meta_saldo_inicial: boolean
          meta_pagamento: boolean
          recorrencia: any | null
          transferencia_par_id: string | null
          cartao_id: string | null
          competencia_fatura: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          conta_id: string
          categoria_id: string
          data: string
          valor: number
          tipo: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          descricao: string
          previsto?: boolean
          realizado?: boolean
          meta_saldo_inicial?: boolean
          meta_pagamento?: boolean
          recorrencia?: any | null
          transferencia_par_id?: string | null
          cartao_id?: string | null
          competencia_fatura?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          conta_id?: string
          categoria_id?: string
          data?: string
          valor?: number
          tipo?: 'Entrada' | 'Saida' | 'Investimento' | 'Transferencia' | 'Estorno'
          descricao?: string
          previsto?: boolean
          realizado?: boolean
          meta_saldo_inicial?: boolean
          meta_pagamento?: boolean
          recorrencia?: any | null
          transferencia_par_id?: string | null
          cartao_id?: string | null
          competencia_fatura?: string | null
        }
      }
    }
  }
}

export type Categoria = Database['public']['Tables']['categoria']['Row']
export type CategoriaInsert = Database['public']['Tables']['categoria']['Insert']
export type CategoriaUpdate = Database['public']['Tables']['categoria']['Update']

export type ContaBancaria = Database['public']['Tables']['conta_bancaria']['Row']
export type ContaBancariaInsert = Database['public']['Tables']['conta_bancaria']['Insert']
export type ContaBancariaUpdate = Database['public']['Tables']['conta_bancaria']['Update']

export type TransacaoBanco = Database['public']['Tables']['transacao_banco']['Row']
export type TransacaoBancoInsert = Database['public']['Tables']['transacao_banco']['Insert']
export type TransacaoBancoUpdate = Database['public']['Tables']['transacao_banco']['Update']