import { useState, useEffect } from 'react'
import { supabase, TransacaoBanco, TransacaoBancoInsert, TransacaoBancoUpdate } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

interface UseTransacoesReturn {
  transacoes: TransacaoBanco[]
  loading: boolean
  error: string | null
  createTransacao: (transacao: Omit<TransacaoBancoInsert, 'user_id'>) => Promise<TransacaoBanco | null>
  updateTransacao: (id: string, updates: TransacaoBancoUpdate) => Promise<TransacaoBanco | null>
  deleteTransacao: (id: string) => Promise<boolean>
  refreshTransacoes: () => Promise<void>
  getTransacoesPorConta: (contaId: string) => TransacaoBanco[]
  getTransacoesPorCategoria: (categoriaId: string) => TransacaoBanco[]
  getTransacoesPorPeriodo: (dataInicio: string, dataFim: string) => TransacaoBanco[]
  getTotalPorTipo: (tipo: TransacaoBanco['tipo'], dataInicio?: string, dataFim?: string) => number
}

export const useTransacoes = (): UseTransacoesReturn => {
  const { user } = useAuth()
  const [transacoes, setTransacoes] = useState<TransacaoBanco[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTransacoes = async () => {
    if (!user) {
      setTransacoes([])
      setLoading(false)
      return
    }

    try {
      setError(null)
      console.log('🔄 Buscando transações...')

      const { data, error: fetchError } = await supabase
        .from('transacao_banco')
        .select(`
          *,
          conta_bancaria:conta_id (nome),
          categoria:categoria_id (nome, tipo)
        `)
        .eq('user_id', user.id)
        .order('data', { ascending: false })

      if (fetchError) {
        console.error('❌ Erro ao buscar transações:', fetchError.message)
        setError(`Erro ao carregar transações: ${fetchError.message}`)
        return
      }

      console.log(`✅ ${data?.length || 0} transações carregadas`)
      setTransacoes(data || [])
    } catch (err) {
      console.error('💥 Erro inesperado ao buscar transações:', err)
      setError('Erro inesperado ao carregar transações')
    } finally {
      setLoading(false)
    }
  }

  const createTransacao = async (transacaoData: Omit<TransacaoBancoInsert, 'user_id'>): Promise<TransacaoBanco | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Criando nova transação:', transacaoData.descricao)

      // Validate required relationships
      const { data: conta } = await supabase
        .from('conta_bancaria')
        .select('id')
        .eq('id', transacaoData.conta_id)
        .eq('user_id', user.id)
        .single()

      if (!conta) {
        setError('Conta bancária não encontrada')
        return null
      }

      const { data: categoria } = await supabase
        .from('categoria')
        .select('id')
        .eq('id', transacaoData.categoria_id)
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .single()

      if (!categoria) {
        setError('Categoria não encontrada')
        return null
      }

      const { data, error: insertError } = await supabase
        .from('transacao_banco')
        .insert({
          ...transacaoData,
          user_id: user.id,
        })
        .select(`
          *,
          conta_bancaria:conta_id (nome),
          categoria:categoria_id (nome, tipo)
        `)
        .single()

      if (insertError) {
        console.error('❌ Erro ao criar transação:', insertError.message)
        setError(`Erro ao criar transação: ${insertError.message}`)
        return null
      }

      console.log('✅ Transação criada:', data.descricao)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao criar transação:', err)
      setError('Erro inesperado ao criar transação')
      return null
    }
  }

  const updateTransacao = async (id: string, updates: TransacaoBancoUpdate): Promise<TransacaoBanco | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Atualizando transação:', id)

      // Validate updated relationships if they are being changed
      if (updates.conta_id) {
        const { data: conta } = await supabase
          .from('conta_bancaria')
          .select('id')
          .eq('id', updates.conta_id)
          .eq('user_id', user.id)
          .single()

        if (!conta) {
          setError('Conta bancária não encontrada')
          return null
        }
      }

      if (updates.categoria_id) {
        const { data: categoria } = await supabase
          .from('categoria')
          .select('id')
          .eq('id', updates.categoria_id)
          .or(`user_id.eq.${user.id},user_id.is.null`)
          .single()

        if (!categoria) {
          setError('Categoria não encontrada')
          return null
        }
      }

      const { data, error: updateError } = await supabase
        .from('transacao_banco')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select(`
          *,
          conta_bancaria:conta_id (nome),
          categoria:categoria_id (nome, tipo)
        `)
        .single()

      if (updateError) {
        console.error('❌ Erro ao atualizar transação:', updateError.message)
        setError(`Erro ao atualizar transação: ${updateError.message}`)
        return null
      }

      console.log('✅ Transação atualizada:', data.descricao)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao atualizar transação:', err)
      setError('Erro inesperado ao atualizar transação')
      return null
    }
  }

  const deleteTransacao = async (id: string): Promise<boolean> => {
    if (!user) {
      setError('Usuário não autenticado')
      return false
    }

    try {
      setError(null)
      console.log('🔄 Deletando transação:', id)

      const { error: deleteError } = await supabase
        .from('transacao_banco')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (deleteError) {
        console.error('❌ Erro ao deletar transação:', deleteError.message)
        setError(`Erro ao deletar transação: ${deleteError.message}`)
        return false
      }

      console.log('✅ Transação deletada')
      return true
    } catch (err) {
      console.error('💥 Erro inesperado ao deletar transação:', err)
      setError('Erro inesperado ao deletar transação')
      return false
    }
  }

  const getTransacoesPorConta = (contaId: string): TransacaoBanco[] => {
    return transacoes.filter(t => t.conta_id === contaId)
  }

  const getTransacoesPorCategoria = (categoriaId: string): TransacaoBanco[] => {
    return transacoes.filter(t => t.categoria_id === categoriaId)
  }

  const getTransacoesPorPeriodo = (dataInicio: string, dataFim: string): TransacaoBanco[] => {
    return transacoes.filter(t => t.data >= dataInicio && t.data <= dataFim)
  }

  const getTotalPorTipo = (tipo: TransacaoBanco['tipo'], dataInicio?: string, dataFim?: string): number => {
    let transacoesFiltradas = transacoes.filter(t => t.tipo === tipo && t.realizado)

    if (dataInicio && dataFim) {
      transacoesFiltradas = transacoesFiltradas.filter(t => t.data >= dataInicio && t.data <= dataFim)
    }

    return transacoesFiltradas.reduce((total, t) => total + t.valor, 0)
  }

  const refreshTransacoes = async () => {
    setLoading(true)
    await fetchTransacoes()
  }

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchTransacoes()

    if (!user) return

    // Set up real-time subscription
    console.log('🔄 Configurando real-time para transações...')
    const subscription = supabase
      .channel('transacoes-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transacao_banco',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('🔄 Mudança detectada em transações:', payload.eventType)
          fetchTransacoes()
        }
      )
      .subscribe()

    return () => {
      console.log('🔄 Desconectando real-time transações...')
      subscription.unsubscribe()
    }
  }, [user])

  return {
    transacoes,
    loading,
    error,
    createTransacao,
    updateTransacao,
    deleteTransacao,
    refreshTransacoes,
    getTransacoesPorConta,
    getTransacoesPorCategoria,
    getTransacoesPorPeriodo,
    getTotalPorTipo,
  }
}