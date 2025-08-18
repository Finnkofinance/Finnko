import { supabase } from '../lib/supabase'

export interface UserData {
  perfil: {
    id: string
    email: string
    nome_completo: string
    data_nascimento: string
    telefone: string
    sexo: string
    brasileiro: boolean
    objetivo_financeiro: string
    created_at: string
    updated_at: string
  } | null
  contas: any[]
  transacoes: any[]
  categorias: any[]
}

/**
 * Busca TODOS os dados do usuário logado
 * Inclui: perfil, contas, transações e categorias (globais + do usuário)
 */
export const buscarDadosUsuario = async (userId: string): Promise<UserData> => {
  try {
    console.log('🔄 Buscando dados completos do usuário:', userId)

    // 1. Buscar perfil do usuário
    console.log('📄 Buscando perfil...')
    const { data: perfil, error: perfilError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', userId)
      .single()

    if (perfilError) {
      console.warn('⚠️ Erro ao buscar perfil (pode ser usuário novo):', perfilError.message)
    } else {
      console.log('✅ Perfil encontrado:', perfil?.nome_completo)
    }

    // 2. Buscar contas bancárias do usuário
    console.log('🏦 Buscando contas bancárias...')
    const { data: contas, error: contasError } = await supabase
      .from('conta_bancaria')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (contasError) {
      console.error('❌ Erro ao buscar contas:', contasError.message)
    } else {
      console.log(`✅ ${contas?.length || 0} contas encontradas`)
    }

    // 3. Buscar transações do usuário
    console.log('💰 Buscando transações...')
    const { data: transacoes, error: transacoesError } = await supabase
      .from('transacao_banco')
      .select('*')
      .eq('user_id', userId)
      .order('data', { ascending: false })

    if (transacoesError) {
      console.error('❌ Erro ao buscar transações:', transacoesError.message)
    } else {
      console.log(`✅ ${transacoes?.length || 0} transações encontradas`)
    }

    // 4. Buscar categorias (globais + do usuário)
    console.log('🏷️ Buscando categorias...')
    const { data: categorias, error: categoriasError } = await supabase
      .from('categoria')
      .select('*')
      .or(`user_id.is.null,user_id.eq.${userId}`)
      .order('tipo', { ascending: true })
      .order('nome', { ascending: true })

    if (categoriasError) {
      console.error('❌ Erro ao buscar categorias:', categoriasError.message)
    } else {
      console.log(`✅ ${categorias?.length || 0} categorias encontradas`)
      
      // Log detalhado das categorias
      const categoriasGlobais = categorias?.filter(c => c.user_id === null) || []
      const categoriasUsuario = categorias?.filter(c => c.user_id === userId) || []
      console.log(`  - Globais: ${categoriasGlobais.length}`)
      console.log(`  - Do usuário: ${categoriasUsuario.length}`)
    }

    const resultado: UserData = {
      perfil: perfil || null,
      contas: contas || [],
      transacoes: transacoes || [],
      categorias: categorias || []
    }

    console.log('✅ Dados do usuário carregados com sucesso!')
    return resultado

  } catch (error) {
    console.error('💥 Erro crítico ao buscar dados do usuário:', error)
    
    // Retornar dados vazios em caso de erro
    return {
      perfil: null,
      contas: [],
      transacoes: [],
      categorias: []
    }
  }
}

/**
 * Busca apenas o perfil do usuário
 */
export const buscarPerfilUsuario = async (userId: string) => {
  try {
    console.log('📄 Buscando perfil do usuário:', userId)

    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.warn('⚠️ Perfil não encontrado (usuário pode ser novo):', error.message)
      return null
    }

    console.log('✅ Perfil encontrado:', data.nome_completo)
    return data

  } catch (error) {
    console.error('💥 Erro ao buscar perfil:', error)
    return null
  }
}

/**
 * Verifica se é a primeira vez do usuário (não tem perfil completo)
 */
export const isUsuarioNovo = async (userId: string): Promise<boolean> => {
  try {
    const perfil = await buscarPerfilUsuario(userId)
    return perfil === null
  } catch (error) {
    console.error('💥 Erro ao verificar se usuário é novo:', error)
    return true // Em caso de erro, assumir que é novo
  }
}

/**
 * Verifica se usuário tem dados (contas, transações)
 */
export const usuarioTemDados = async (userId: string): Promise<boolean> => {
  try {
    // Verificar se tem pelo menos uma conta ou transação
    const [{ count: contasCount }, { count: transacoesCount }] = await Promise.all([
      supabase
        .from('conta_bancaria')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId),
      supabase
        .from('transacao_banco')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
    ])

    const temDados = (contasCount || 0) > 0 || (transacoesCount || 0) > 0
    console.log(`👤 Usuário tem dados: ${temDados} (contas: ${contasCount}, transações: ${transacoesCount})`)
    
    return temDados

  } catch (error) {
    console.error('💥 Erro ao verificar dados do usuário:', error)
    return false
  }
}

/**
 * Status completo do usuário para debug
 */
export const getStatusUsuario = async (userId: string) => {
  try {
    console.log('🔍 Analisando status completo do usuário...')

    const [dadosCompletos, isNovo, temDados] = await Promise.all([
      buscarDadosUsuario(userId),
      isUsuarioNovo(userId),
      usuarioTemDados(userId)
    ])

    const status = {
      userId,
      isNovo,
      temDados,
      perfil: {
        existe: !!dadosCompletos.perfil,
        nomeCompleto: dadosCompletos.perfil?.nome_completo || 'N/A',
        objetivo: dadosCompletos.perfil?.objetivo_financeiro || 'N/A'
      },
      contas: {
        quantidade: dadosCompletos.contas.length,
        nomes: dadosCompletos.contas.map(c => c.nome)
      },
      transacoes: {
        quantidade: dadosCompletos.transacoes.length
      },
      categorias: {
        total: dadosCompletos.categorias.length,
        globais: dadosCompletos.categorias.filter(c => c.user_id === null).length,
        doUsuario: dadosCompletos.categorias.filter(c => c.user_id === userId).length
      }
    }

    console.log('📊 Status do usuário:', status)
    return status

  } catch (error) {
    console.error('💥 Erro ao obter status do usuário:', error)
    return null
  }
}