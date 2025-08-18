import React, { useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useCategorias, useContas, useTransacoes } from '../hooks'

const SupabaseTest: React.FC = () => {
  const { user } = useAuth()
  const { categorias, loading: categoriasLoading } = useCategorias()
  const { contas, loading: contasLoading } = useContas()
  const { transacoes, loading: transacoesLoading } = useTransacoes()

  useEffect(() => {
    if (user) {
      console.log('✅ Usuário autenticado:', user.email)
      console.log('📊 Categorias carregadas:', categorias.length)
      console.log('🏦 Contas carregadas:', contas.length)
      console.log('💰 Transações carregadas:', transacoes.length)
    }
  }, [user, categorias, contas, transacoes])

  if (!user) {
    return <div>Usuário não autenticado</div>
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-800 mb-2">
        🎉 Supabase Integration Test
      </h3>
      <div className="space-y-2 text-sm text-green-700">
        <p>✅ Usuário: {user.email}</p>
        <p>📊 Categorias: {categoriasLoading ? 'Carregando...' : `${categorias.length} itens`}</p>
        <p>🏦 Contas: {contasLoading ? 'Carregando...' : `${contas.length} itens`}</p>
        <p>💰 Transações: {transacoesLoading ? 'Carregando...' : `${transacoes.length} itens`}</p>
      </div>
    </div>
  )
}

export default SupabaseTest