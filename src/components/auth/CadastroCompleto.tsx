import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { AlertTriangle, CheckCircle, X, Eye, EyeOff } from 'lucide-react'

interface FormData {
  email: string
  senha: string
  confirmarSenha: string
  nomeCompleto: string
  dataNascimento: string
  telefone: string
  sexo: string
  brasileiro: boolean
  objetivoFinanceiro: string
}

const CadastroCompleto: React.FC = () => {
  const { signUp } = useAuth()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<string | null>(null)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    email: '',
    senha: '',
    confirmarSenha: '',
    nomeCompleto: '',
    dataNascimento: '',
    telefone: '',
    sexo: '',
    brasileiro: false,
    objetivoFinanceiro: ''
  })

  const objetivosFinanceiros = [
    'Quero sair das dívidas e ter paz financeira',
    'Quero descobrir para onde meu dinheiro vai',
    'Quero organizar minhas finanças sem complicação',
    'Quero fazer sobrar mais dinheiro todo mês',
    'Quero começar a investir e ver meu dinheiro crescer',
    'Quero realizar um objetivo específico (viagem, carro, casa, etc.)'
  ]

  const limparMensagens = () => {
    setErro(null)
    setSucesso(null)
  }

  const formatarTelefone = (telefone: string) => {
    // Remove tudo que não é número
    const numeros = telefone.replace(/\D/g, '')
    
    // Aplica máscara (XX) XXXXX-XXXX
    if (numeros.length <= 11) {
      return numeros
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2')
    }
    return numeros.slice(0, 11)
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
  }

  const formatarData = (data: string) => {
    // Remove tudo que não é número
    const numeros = data.replace(/\D/g, '')
    
    // Aplica máscara DD/MM/AAAA
    if (numeros.length <= 8) {
      return numeros
        .replace(/(\d{2})(\d)/, '$1/$2')
        .replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3')
    }
    return numeros.slice(0, 8)
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3')
  }

  const validarFormulario = (): boolean => {
    limparMensagens()

    // Email
    if (!formData.email || !formData.email.includes('@')) {
      setErro('Email inválido')
      return false
    }

    // Senha
    if (!formData.senha || formData.senha.length < 6) {
      setErro('Senha deve ter pelo menos 6 caracteres')
      return false
    }

    // Confirmar senha
    if (formData.senha !== formData.confirmarSenha) {
      setErro('Senhas não coincidem')
      return false
    }

    // Nome completo
    if (!formData.nomeCompleto || formData.nomeCompleto.trim().length < 3) {
      setErro('Nome completo deve ter pelo menos 3 caracteres')
      return false
    }

    // Data de nascimento
    if (!formData.dataNascimento || !/^\d{2}\/\d{2}\/\d{4}$/.test(formData.dataNascimento)) {
      setErro('Data de nascimento inválida (formato: DD/MM/AAAA)')
      return false
    }

    // Validar se data é válida
    const [dia, mes, ano] = formData.dataNascimento.split('/').map(Number)
    const dataObj = new Date(ano, mes - 1, dia)
    if (dataObj.getDate() !== dia || dataObj.getMonth() !== mes - 1 || dataObj.getFullYear() !== ano) {
      setErro('Data de nascimento inválida')
      return false
    }

    // Verificar se é maior de idade
    const hoje = new Date()
    const idade = hoje.getFullYear() - ano
    if (idade < 18 || (idade === 18 && hoje < new Date(hoje.getFullYear(), mes - 1, dia))) {
      setErro('Você deve ter pelo menos 18 anos para se cadastrar')
      return false
    }

    // Telefone
    if (!formData.telefone || formData.telefone.replace(/\D/g, '').length < 10) {
      setErro('Telefone deve ter pelo menos 10 dígitos')
      return false
    }

    // Sexo
    if (!formData.sexo) {
      setErro('Selecione o sexo')
      return false
    }

    // Objetivo financeiro
    if (!formData.objetivoFinanceiro) {
      setErro('Selecione seu objetivo financeiro')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validarFormulario()) return

    setLoading(true)
    console.log('🚀 INICIANDO CADASTRO COMPLETO')
    console.log('Email:', formData.email)
    console.log('Nome:', formData.nomeCompleto)

    try {
      // 1. Criar conta no Supabase Auth
      console.log('🔄 Criando conta no Supabase Auth...')
      const { error: authError } = await signUp(formData.email, formData.senha)
      
      if (authError) {
        throw new Error(authError.message)
      }

      // 2. Buscar o usuário criado para obter o ID
      console.log('🔄 Buscando dados do usuário criado...')
      const { data: authData } = await supabase.auth.getUser()
      
      if (!authData.user) {
        throw new Error('Erro ao obter dados do usuário após cadastro')
      }

      const userId = authData.user.id

      // 3. Salvar dados completos na tabela usuarios
      console.log('🔄 Salvando dados completos do usuário...')
      const { error: profileError } = await supabase
        .from('usuarios')
        .insert({
          id: userId,
          email: formData.email,
          nome_completo: formData.nomeCompleto,
          data_nascimento: formData.dataNascimento,
          telefone: formData.telefone.replace(/\D/g, ''), // Salvar só números
          sexo: formData.sexo,
          brasileiro: formData.brasileiro,
          objetivo_financeiro: formData.objetivoFinanceiro,
          created_at: new Date().toISOString()
        })

      if (profileError) {
        console.error('❌ Erro ao salvar perfil:', profileError)
        // Não falhar completamente se não conseguir salvar o perfil
        console.warn('⚠️ Continuando com cadastro mesmo com erro no perfil')
      } else {
        console.log('✅ Perfil salvo com sucesso!')
      }

      setSucesso('Conta criada com sucesso! Você já pode usar a plataforma.')
      console.log('✅ CADASTRO COMPLETO REALIZADO!')

      // Limpar formulário
      setFormData({
        email: '',
        senha: '',
        confirmarSenha: '',
        nomeCompleto: '',
        dataNascimento: '',
        telefone: '',
        sexo: '',
        brasileiro: false,
        objetivoFinanceiro: ''
      })

    } catch (error) {
      console.error('❌ Erro no cadastro completo:', error)
      const message = error instanceof Error ? error.message : 'Erro desconhecido'
      setErro(message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    limparMensagens()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            🚀 Crie sua conta no Finnko
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Preencha seus dados para começar a organizar suas finanças
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          {(erro) && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg flex items-start">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0 mt-0.5" />
              <div className="text-red-800 dark:text-red-200 text-sm">
                <div className="font-medium">Erro:</div>
                <div>{erro}</div>
              </div>
              <button
                onClick={limparMensagens}
                className="ml-auto text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {sucesso && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg flex items-start">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mr-3 flex-shrink-0 mt-0.5" />
              <div className="text-green-800 dark:text-green-200 text-sm">
                <div className="font-medium">Sucesso:</div>
                <div>{sucesso}</div>
              </div>
              <button
                onClick={() => setSucesso(null)}
                className="ml-auto text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Dados de Acesso */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                📧 Dados de Acesso
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {/* Email */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    required
                    disabled={loading}
                  />
                </div>

                {/* Senha */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Senha *
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarSenha ? 'text' : 'password'}
                      value={formData.senha}
                      onChange={(e) => handleInputChange('senha', e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      {mostrarSenha ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirmar Senha */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Confirmar Senha *
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarConfirmarSenha ? 'text' : 'password'}
                      value={formData.confirmarSenha}
                      onChange={(e) => handleInputChange('confirmarSenha', e.target.value)}
                      placeholder="Digite a senha novamente"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                    >
                      {mostrarConfirmarSenha ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Dados Pessoais */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                👤 Dados Pessoais
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                {/* Nome Completo */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    value={formData.nomeCompleto}
                    onChange={(e) => handleInputChange('nomeCompleto', e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    required
                    disabled={loading}
                  />
                </div>

                {/* Data de Nascimento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Data de Nascimento *
                  </label>
                  <input
                    type="text"
                    value={formData.dataNascimento}
                    onChange={(e) => handleInputChange('dataNascimento', formatarData(e.target.value))}
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    required
                    disabled={loading}
                  />
                </div>

                {/* Telefone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange('telefone', formatarTelefone(e.target.value))}
                    placeholder="(11) 99999-9999"
                    maxLength={15}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    required
                    disabled={loading}
                  />
                </div>

                {/* Sexo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sexo *
                  </label>
                  <select
                    value={formData.sexo}
                    onChange={(e) => handleInputChange('sexo', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    required
                    disabled={loading}
                  >
                    <option value="">Selecione o sexo</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Outro">Outro</option>
                    <option value="Prefiro não informar">Prefiro não informar</option>
                  </select>
                </div>

                {/* Brasileiro */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nacionalidade
                  </label>
                  <div className="flex items-center h-12">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.brasileiro}
                        onChange={(e) => handleInputChange('brasileiro', e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                        disabled={loading}
                      />
                      <span className="ml-2 text-sm text-gray-900 dark:text-gray-300">
                        Sou brasileiro
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Objetivo Financeiro */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                🎯 Objetivo Financeiro
              </h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Qual é seu principal objetivo financeiro? *
                </label>
                <select
                  value={formData.objetivoFinanceiro}
                  onChange={(e) => handleInputChange('objetivoFinanceiro', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  required
                  disabled={loading}
                >
                  <option value="">Selecione seu objetivo financeiro</option>
                  {objetivosFinanceiros.map((objetivo, index) => (
                    <option key={index} value={objetivo}>{objetivo}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Botão de Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-4 px-6 rounded-lg transition-colors text-lg"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Criando conta...
                </div>
              ) : (
                '🚀 Criar Minha Conta'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              🔐 Seus dados estão protegidos e serão usados apenas para personalizar sua experiência financeira
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CadastroCompleto