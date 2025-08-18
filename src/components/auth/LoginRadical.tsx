import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContextRadical'
import { AlertTriangle, CheckCircle, X } from 'lucide-react'

const LoginRadical: React.FC = () => {
  const { login, cadastro, loading, error } = useAuth()
  const [modo, setModo] = useState<'login' | 'cadastro'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<string | null>(null)

  const limparMensagens = () => {
    setErro(null)
    setSucesso(null)
  }

  const validarFormulario = (): boolean => {
    limparMensagens()

    if (!email || !email.includes('@')) {
      setErro('Email inválido')
      return false
    }

    if (!password || password.length < 6) {
      setErro('Senha deve ter pelo menos 6 caracteres')
      return false
    }

    if (modo === 'cadastro' && password !== confirmPassword) {
      setErro('Senhas não coincidem')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validarFormulario()) return

    console.log(`🚀 INICIANDO ${modo.toUpperCase()} RADICAL`)
    console.log('Email:', email)
    console.log('Password length:', password.length)

    try {
      if (modo === 'login') {
        await login(email, password)
        setSucesso('Login realizado com sucesso!')
      } else {
        await cadastro(email, password)
        setSucesso('Cadastro realizado! Você pode fazer login agora.')
        setModo('login')
        setPassword('')
        setConfirmPassword('')
      }
    } catch (err) {
      console.error('❌ Erro no formulário:', err)
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setErro(message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🚀 Finnko Radical</h1>
          <p className="text-gray-600">Versão simplificada para resolver problemas de auth</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex mb-6">
            <button
              onClick={() => setModo('login')}
              className={`flex-1 py-2 px-4 text-center ${
                modo === 'login'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              } rounded-l-lg transition-colors`}
            >
              Login
            </button>
            <button
              onClick={() => setModo('cadastro')}
              className={`flex-1 py-2 px-4 text-center ${
                modo === 'cadastro'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              } rounded-r-lg transition-colors`}
            >
              Cadastro
            </button>
          </div>

          {(erro || error) && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
              <AlertTriangle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
              <div className="text-red-800 text-sm">
                <div className="font-medium">Erro:</div>
                <div>{erro || error}</div>
              </div>
              <button
                onClick={limparMensagens}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {sucesso && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start">
              <CheckCircle className="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5" />
              <div className="text-green-800 text-sm">
                <div className="font-medium">Sucesso:</div>
                <div>{sucesso}</div>
              </div>
              <button
                onClick={() => setSucesso(null)}
                className="ml-auto text-green-600 hover:text-green-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha (mín. 6 chars)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={loading}
              />
            </div>

            {modo === 'cadastro' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmar Senha
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirme sua senha"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Carregando...' : (modo === 'login' ? 'Entrar' : 'Criar Conta')}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              🔍 Abra o Console (F12) para ver logs detalhados
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginRadical