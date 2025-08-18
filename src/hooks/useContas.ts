import { useState, useEffect } from 'react'
import { supabase, ContaBancaria, ContaBancariaInsert, ContaBancariaUpdate } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

interface UseContasReturn {
  contas: ContaBancaria[]
  loading: boolean
  error: string | null
  createConta: (conta: Omit<ContaBancariaInsert, 'user_id'>) => Promise<ContaBancaria | null>
  updateConta: (id: string, updates: ContaBancariaUpdate) => Promise<ContaBancaria | null>
  deleteConta: (id: string) => Promise<boolean>
  refreshContas: () => Promise<void>
  getSaldoAtual: (contaId: string) => Promise<number>
}

export const useContas = (): UseContasReturn => {
  const { user } = useAuth()
  const [contas, setContas] = useState<ContaBancaria[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchContas = async () => {
    if (!user) {
      setContas([])
      setLoading(false)
      return
    }

    try {
      setError(null)
      console.log('🔄 Buscando contas bancárias...')

      const { data, error: fetchError } = await supabase
        .from('conta_bancaria')
        .select('*')
        .eq('user_id', user.id)
        .order('nome')

      if (fetchError) {
        console.error('❌ Erro ao buscar contas:', fetchError.message)
        setError(`Erro ao carregar contas: ${fetchError.message}`)
        return
      }

      console.log(`✅ ${data?.length || 0} contas carregadas`)
      setContas(data || [])
    } catch (err) {
      console.error('💥 Erro inesperado ao buscar contas:', err)
      setError('Erro inesperado ao carregar contas')
    } finally {
      setLoading(false)
    }
  }

  const createConta = async (contaData: Omit<ContaBancariaInsert, 'user_id'>): Promise<ContaBancaria | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Criando nova conta:', contaData.nome)

      // Check if account name already exists for this user
      const { data: existing } = await supabase
        .from('conta_bancaria')
        .select('id')
        .eq('user_id', user.id)
        .eq('nome', contaData.nome)
        .single()

      if (existing) {
        setError('Já existe uma conta com este nome')
        return null
      }

      const { data, error: insertError } = await supabase
        .from('conta_bancaria')
        .insert({
          ...contaData,
          user_id: user.id,
        })
        .select()
        .single()

      if (insertError) {
        console.error('❌ Erro ao criar conta:', insertError.message)
        setError(`Erro ao criar conta: ${insertError.message}`)
        return null
      }

      console.log('✅ Conta criada:', data.nome)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao criar conta:', err)
      setError('Erro inesperado ao criar conta')
      return null
    }
  }

  const updateConta = async (id: string, updates: ContaBancariaUpdate): Promise<ContaBancaria | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Atualizando conta:', id)

      // Check if new name already exists (if name is being updated)
      if (updates.nome) {
        const { data: existing } = await supabase
          .from('conta_bancaria')
          .select('id')
          .eq('user_id', user.id)
          .eq('nome', updates.nome)
          .neq('id', id)
          .single()

        if (existing) {
          setError('Já existe uma conta com este nome')
          return null
        }
      }

      const { data, error: updateError } = await supabase
        .from('conta_bancaria')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (updateError) {
        console.error('❌ Erro ao atualizar conta:', updateError.message)
        setError(`Erro ao atualizar conta: ${updateError.message}`)
        return null
      }

      console.log('✅ Conta atualizada:', data.nome)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao atualizar conta:', err)
      setError('Erro inesperado ao atualizar conta')
      return null
    }
  }

  const deleteConta = async (id: string): Promise<boolean> => {
    if (!user) {
      setError('Usuário não autenticado')
      return false
    }

    try {
      setError(null)
      console.log('🔄 Deletando conta:', id)

      // Check if account is being used in transactions
      const { data: transacoes } = await supabase
        .from('transacao_banco')
        .select('id')
        .eq('conta_id', id)
        .limit(1)

      if (transacoes && transacoes.length > 0) {
        setError('Não é possível deletar conta que possui transações')
        return false
      }

      const { error: deleteError } = await supabase
        .from('conta_bancaria')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (deleteError) {
        console.error('❌ Erro ao deletar conta:', deleteError.message)
        setError(`Erro ao deletar conta: ${deleteError.message}`)
        return false
      }

      console.log('✅ Conta deletada')
      return true
    } catch (err) {
      console.error('💥 Erro inesperado ao deletar conta:', err)
      setError('Erro inesperado ao deletar conta')
      return false
    }
  }

  const getSaldoAtual = async (contaId: string): Promise<number> => {
    try {
      const conta = contas.find(c => c.id === contaId)
      if (!conta) {
        console.warn('Conta não encontrada:', contaId)
        return 0
      }

      // Calculate current balance: initial balance + sum of all transactions
      const { data: transacoes, error } = await supabase
        .from('transacao_banco')
        .select('valor, tipo')
        .eq('conta_id', contaId)
        .eq('realizado', true)

      if (error) {
        console.error('Erro ao calcular saldo:', error.message)
        return conta.saldo_inicial
      }

      const somaTransacoes = transacoes?.reduce((soma, transacao) => {
        // Add for entries, subtract for exits
        if (transacao.tipo === 'Entrada') {
          return soma + transacao.valor
        } else if (transacao.tipo === 'Saida' || transacao.tipo === 'Transferencia') {
          return soma - transacao.valor
        } else if (transacao.tipo === 'Investimento') {
          return soma - transacao.valor // Investments are outflows
        }
        return soma
      }, 0) || 0

      return conta.saldo_inicial + somaTransacoes
    } catch (err) {
      console.error('Erro inesperado ao calcular saldo:', err)
      return 0
    }
  }

  const refreshContas = async () => {
    setLoading(true)
    await fetchContas()
  }

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchContas()

    if (!user) return

    // Set up real-time subscription
    console.log('🔄 Configurando real-time para contas...')
    const subscription = supabase
      .channel('contas-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conta_bancaria',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('🔄 Mudança detectada em contas:', payload.eventType)
          fetchContas()
        }
      )
      .subscribe()

    return () => {
      console.log('🔄 Desconectando real-time contas...')
      subscription.unsubscribe()
    }
  }, [user])

  return {
    contas,
    loading,
    error,
    createConta,
    updateConta,
    deleteConta,
    refreshContas,
    getSaldoAtual,
  }
}