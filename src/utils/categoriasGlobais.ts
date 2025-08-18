import { supabase } from '../lib/supabase'

// Definição das 33 categorias globais
export const CATEGORIAS_GLOBAIS = [
  // ENTRADAS (10 categorias)
  { nome: 'Salário', tipo: 'Entrada', sistema: false },
  { nome: 'Hora Extra', tipo: 'Entrada', sistema: false },
  { nome: '13º Salário', tipo: 'Entrada', sistema: false },
  { nome: 'Férias', tipo: 'Entrada', sistema: false },
  { nome: 'Bonificação', tipo: 'Entrada', sistema: false },
  { nome: 'Aluguel Recebido', tipo: 'Entrada', sistema: false },
  { nome: 'Pró Labore', tipo: 'Entrada', sistema: false },
  { nome: 'Distribuição de Lucros', tipo: 'Entrada', sistema: false },
  { nome: 'Rendimento de Investimentos', tipo: 'Entrada', sistema: false },
  { nome: 'Outras Entradas', tipo: 'Entrada', sistema: false },

  // SAÍDAS (13 categorias)
  { nome: 'Dízimo e Ofertas', tipo: 'Saida', sistema: false },
  { nome: 'Moradia', tipo: 'Saida', sistema: false },
  { nome: 'Alimentação', tipo: 'Saida', sistema: false },
  { nome: 'Transporte', tipo: 'Saida', sistema: false },
  { nome: 'Saúde', tipo: 'Saida', sistema: false },
  { nome: 'Educação', tipo: 'Saida', sistema: false },
  { nome: 'Lazer e Entretenimento', tipo: 'Saida', sistema: false },
  { nome: 'Dívidas e Obrigações', tipo: 'Saida', sistema: false },
  { nome: 'Impostos e Taxas', tipo: 'Saida', sistema: false },
  { nome: 'Despesas Pessoais', tipo: 'Saida', sistema: false },
  { nome: 'Presentes', tipo: 'Saida', sistema: false },
  { nome: 'Pet', tipo: 'Saida', sistema: false },
  { nome: 'Outras Despesas', tipo: 'Saida', sistema: false },

  // INVESTIMENTOS (7 categorias)
  { nome: 'Reserva para Férias', tipo: 'Investimento', sistema: false },
  { nome: 'Troca de Carro', tipo: 'Investimento', sistema: false },
  { nome: 'Reforma da Casa', tipo: 'Investimento', sistema: false },
  { nome: 'Fundo de Reserva', tipo: 'Investimento', sistema: false },
  { nome: 'Investimento 1', tipo: 'Investimento', sistema: false },
  { nome: 'Serviços', tipo: 'Investimento', sistema: false },
  { nome: 'Serviços 2', tipo: 'Investimento', sistema: false },

  // SISTEMA (3 categorias - não editáveis)
  { nome: 'Transferência', tipo: 'Transferencia', sistema: true },
  { nome: 'Saldo Inicial', tipo: 'Transferencia', sistema: true },
  { nome: 'Pagamento de Cartão', tipo: 'Transferencia', sistema: true }
] as const

/**
 * Verifica se todas as categorias globais existem no banco
 */
export const verificarCategoriasGlobais = async (): Promise<boolean> => {
  try {
    console.log('🔍 Verificando categorias globais...')

    const { data: categoriasExistentes, error } = await supabase
      .from('categoria')
      .select('nome, tipo')
      .is('user_id', null)

    if (error) {
      console.error('❌ Erro ao verificar categorias:', error)
      return false
    }

    const existentes = categoriasExistentes || []
    const faltantes = CATEGORIAS_GLOBAIS.filter(global => 
      !existentes.some(existente => 
        existente.nome === global.nome && existente.tipo === global.tipo
      )
    )

    if (faltantes.length === 0) {
      console.log(`✅ Todas as ${CATEGORIAS_GLOBAIS.length} categorias globais estão presentes`)
      return true
    } else {
      console.warn(`⚠️ Faltam ${faltantes.length} categorias globais:`, faltantes.map(c => `${c.nome} (${c.tipo})`))
      return false
    }

  } catch (error) {
    console.error('💥 Erro ao verificar categorias globais:', error)
    return false
  }
}

/**
 * Insere as categorias globais que estão faltando
 */
export const inserirCategoriasGlobais = async (): Promise<boolean> => {
  try {
    console.log('🔄 Inserindo categorias globais...')

    // Buscar categorias existentes
    const { data: categoriasExistentes, error: erroSelect } = await supabase
      .from('categoria')
      .select('nome, tipo')
      .is('user_id', null)

    if (erroSelect) {
      console.error('❌ Erro ao buscar categorias existentes:', erroSelect)
      return false
    }

    const existentes = categoriasExistentes || []
    
    // Filtrar apenas as que ainda não existem
    const paraInserir = CATEGORIAS_GLOBAIS.filter(global => 
      !existentes.some(existente => 
        existente.nome === global.nome && existente.tipo === global.tipo
      )
    )

    if (paraInserir.length === 0) {
      console.log('✅ Todas as categorias globais já existem')
      return true
    }

    console.log(`🔄 Inserindo ${paraInserir.length} categorias faltantes...`)

    // Preparar dados para inserção
    const dadosParaInserir = paraInserir.map(categoria => ({
      nome: categoria.nome,
      tipo: categoria.tipo,
      sistema: categoria.sistema,
      user_id: null, // null = categoria global
      created_at: new Date().toISOString()
    }))

    // Inserir categorias
    const { error: erroInsert } = await supabase
      .from('categoria')
      .insert(dadosParaInserir)

    if (erroInsert) {
      console.error('❌ Erro ao inserir categorias:', erroInsert)
      return false
    }

    console.log(`✅ ${paraInserir.length} categorias globais inseridas com sucesso!`)
    
    // Verificar se agora estão todas presentes
    const todasPresentes = await verificarCategoriasGlobais()
    
    if (todasPresentes) {
      console.log('🎉 Todas as 33 categorias globais estão configuradas!')
    }

    return todasPresentes

  } catch (error) {
    console.error('💥 Erro crítico ao inserir categorias globais:', error)
    return false
  }
}

/**
 * Garante que todas as categorias globais existem
 * Se não existirem, tenta criar
 */
export const garantirCategoriasGlobais = async (): Promise<boolean> => {
  try {
    console.log('🎯 Garantindo que categorias globais existem...')

    // Primeiro, verificar se já existem
    const jaExistem = await verificarCategoriasGlobais()
    
    if (jaExistem) {
      console.log('✅ Categorias globais já configuradas')
      return true
    }

    // Se não existem, tentar inserir
    console.log('🔄 Categorias globais não encontradas, inserindo...')
    const inseridas = await inserirCategoriasGlobais()

    if (inseridas) {
      console.log('🎉 Categorias globais configuradas com sucesso!')
      return true
    } else {
      console.error('❌ Falha ao configurar categorias globais')
      return false
    }

  } catch (error) {
    console.error('💥 Erro ao garantir categorias globais:', error)
    return false
  }
}

/**
 * Estatísticas das categorias globais
 */
export const estatisticasCategoriasGlobais = async () => {
  try {
    const { data, error } = await supabase
      .from('categoria')
      .select('tipo')
      .is('user_id', null)

    if (error) {
      console.error('❌ Erro ao buscar estatísticas:', error)
      return null
    }

    const estatisticas = (data || []).reduce((acc, categoria) => {
      acc[categoria.tipo] = (acc[categoria.tipo] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const total = Object.values(estatisticas).reduce((sum, count) => sum + count, 0)

    const resultado = {
      ...estatisticas,
      total,
      esperado: CATEGORIAS_GLOBAIS.length,
      completo: total === CATEGORIAS_GLOBAIS.length
    }

    console.log('📊 Estatísticas das categorias globais:', resultado)
    return resultado

  } catch (error) {
    console.error('💥 Erro ao obter estatísticas:', error)
    return null
  }
}

/**
 * Hook para usar em componentes React
 */
export const useCategoriasGlobais = () => {
  const verificar = () => verificarCategoriasGlobais()
  const inserir = () => inserirCategoriasGlobais()
  const garantir = () => garantirCategoriasGlobais()
  const estatisticas = () => estatisticasCategoriasGlobais()

  return {
    verificar,
    inserir, 
    garantir,
    estatisticas,
    TOTAL_ESPERADO: CATEGORIAS_GLOBAIS.length
  }
}