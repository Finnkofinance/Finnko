import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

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