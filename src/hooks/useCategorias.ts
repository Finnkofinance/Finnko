import { useState, useEffect } from 'react'
import { supabase, Categoria, CategoriaInsert, CategoriaUpdate } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { ensureGlobalCategoriesExist } from '../data/defaultCategories'

interface UseCategoriasReturn {
  categorias: Categoria[]
  loading: boolean
  error: string | null
  createCategoria: (categoria: Omit<CategoriaInsert, 'user_id'>) => Promise<Categoria | null>
  updateCategoria: (id: string, updates: CategoriaUpdate) => Promise<Categoria | null>
  deleteCategoria: (id: string) => Promise<boolean>
  refreshCategorias: () => Promise<void>
}

export const useCategorias = (): UseCategoriasReturn => {
  const { user } = useAuth()
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCategorias = async () => {
    if (!user) {
      setCategorias([])
      setLoading(false)
      return
    }

    try {
      setError(null)
      console.log('🔄 Buscando categorias do usuário:', user.email)

      // First ensure global categories exist - FORCE INSERT
      console.log('🔧 Garantindo que categorias globais existam...')
      await ensureGlobalCategoriesExist()

      // Add a small delay to ensure categories are inserted
      await new Promise(resolve => setTimeout(resolve, 500))

      // Fetch both user categories and global categories
      const { data, error: fetchError } = await supabase
        .from('categoria')
        .select('*')
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .order('tipo', { ascending: true })
        .order('nome', { ascending: true })

      if (fetchError) {
        console.error('❌ Erro ao buscar categorias:', fetchError.message)
        setError(`Erro ao carregar categorias: ${fetchError.message}`)
        return
      }

      console.log(`✅ ${data?.length || 0} categorias carregadas para ${user.email}`)
      console.log('📊 Tipos encontrados:', [...new Set(data?.map(c => c.tipo) || [])])
      
      // If we still don't have categories, something is wrong
      if (!data || data.length === 0) {
        console.warn('⚠️ Nenhuma categoria encontrada! Tentando inserir novamente...')
        await ensureGlobalCategoriesExist()
        
        // Try fetching again
        const { data: retryData, error: retryError } = await supabase
          .from('categoria')
          .select('*')
          .or(`user_id.eq.${user.id},user_id.is.null`)
          .order('tipo', { ascending: true })
          .order('nome', { ascending: true })
          
        if (!retryError && retryData) {
          console.log(`✅ RETRY: ${retryData.length} categorias carregadas`)
          setCategorias(retryData)
        } else {
          console.error('❌ RETRY falhou:', retryError?.message)
          setCategorias([])
        }
      } else {
        setCategorias(data)
      }
    } catch (err) {
      console.error('💥 Erro inesperado ao buscar categorias:', err)
      setError('Erro inesperado ao carregar categorias')
    } finally {
      setLoading(false)
    }
  }

  const createCategoria = async (categoriaData: Omit<CategoriaInsert, 'user_id'>): Promise<Categoria | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Criando nova categoria:', categoriaData.nome)

      // Check if category name already exists for this user
      const { data: existing } = await supabase
        .from('categoria')
        .select('id')
        .eq('user_id', user.id)
        .eq('nome', categoriaData.nome)
        .single()

      if (existing) {
        setError('Já existe uma categoria com este nome')
        return null
      }

      const { data, error: insertError } = await supabase
        .from('categoria')
        .insert({
          ...categoriaData,
          user_id: user.id,
        })
        .select()
        .single()

      if (insertError) {
        console.error('❌ Erro ao criar categoria:', insertError.message)
        setError(`Erro ao criar categoria: ${insertError.message}`)
        return null
      }

      console.log('✅ Categoria criada:', data.nome)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao criar categoria:', err)
      setError('Erro inesperado ao criar categoria')
      return null
    }
  }

  const updateCategoria = async (id: string, updates: CategoriaUpdate): Promise<Categoria | null> => {
    if (!user) {
      setError('Usuário não autenticado')
      return null
    }

    try {
      setError(null)
      console.log('🔄 Atualizando categoria:', id)

      // Don't allow editing system categories
      const categoria = categorias.find(c => c.id === id)
      if (categoria?.sistema) {
        setError('Não é possível editar categorias do sistema')
        return null
      }

      // Check if new name already exists (if name is being updated)
      if (updates.nome) {
        const { data: existing } = await supabase
          .from('categoria')
          .select('id')
          .eq('user_id', user.id)
          .eq('nome', updates.nome)
          .neq('id', id)
          .single()

        if (existing) {
          setError('Já existe uma categoria com este nome')
          return null
        }
      }

      const { data, error: updateError } = await supabase
        .from('categoria')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (updateError) {
        console.error('❌ Erro ao atualizar categoria:', updateError.message)
        setError(`Erro ao atualizar categoria: ${updateError.message}`)
        return null
      }

      console.log('✅ Categoria atualizada:', data.nome)
      return data
    } catch (err) {
      console.error('💥 Erro inesperado ao atualizar categoria:', err)
      setError('Erro inesperado ao atualizar categoria')
      return null
    }
  }

  const deleteCategoria = async (id: string): Promise<boolean> => {
    if (!user) {
      setError('Usuário não autenticado')
      return false
    }

    try {
      setError(null)
      console.log('🔄 Deletando categoria:', id)

      // Don't allow deleting system categories
      const categoria = categorias.find(c => c.id === id)
      if (categoria?.sistema) {
        setError('Não é possível deletar categorias do sistema')
        return false
      }

      // Check if category is being used in transactions
      const { data: transacoes } = await supabase
        .from('transacao_banco')
        .select('id')
        .eq('categoria_id', id)
        .limit(1)

      if (transacoes && transacoes.length > 0) {
        setError('Não é possível deletar categoria que possui transações')
        return false
      }

      const { error: deleteError } = await supabase
        .from('categoria')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (deleteError) {
        console.error('❌ Erro ao deletar categoria:', deleteError.message)
        setError(`Erro ao deletar categoria: ${deleteError.message}`)
        return false
      }

      console.log('✅ Categoria deletada')
      return true
    } catch (err) {
      console.error('💥 Erro inesperado ao deletar categoria:', err)
      setError('Erro inesperado ao deletar categoria')
      return false
    }
  }

  const refreshCategorias = async () => {
    setLoading(true)
    await fetchCategorias()
  }

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchCategorias()

    if (!user) return

    // Set up real-time subscription
    console.log('🔄 Configurando real-time para categorias...')
    const subscription = supabase
      .channel('categorias-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'categoria',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('🔄 Mudança detectada em categorias:', payload.eventType)
          fetchCategorias()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'categoria',
          filter: 'user_id=is.null',
        },
        (payload) => {
          console.log('🔄 Mudança detectada em categorias globais:', payload.eventType)
          fetchCategorias()
        }
      )
      .subscribe()

    return () => {
      console.log('🔄 Desconectando real-time categorias...')
      subscription.unsubscribe()
    }
  }, [user])

  return {
    categorias,
    loading,
    error,
    createCategoria,
    updateCategoria,
    deleteCategoria,
    refreshCategorias,
  }
}