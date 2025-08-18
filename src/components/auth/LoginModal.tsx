import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Eye, EyeOff, Mail, Lock, User, AlertCircle } from 'lucide-react'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
}

type AuthMode = 'login' | 'register' | 'reset'

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp, resetPassword } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setError(null)
    setSuccess(null)
    setShowPassword(false)
  }

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode)
    resetForm()
  }

  const validateForm = (): boolean => {
    setError(null)

    if (!email || !email.includes('@')) {
      setError('Por favor, insira um email válido')
      return false
    }

    if (mode !== 'reset') {
      if (!password || password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres')
        return false
      }

      if (mode === 'register' && password !== confirmPassword) {
        setError('As senhas não coincidem')
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    console.log(`🔄 Iniciando ${mode} para:`, email)

    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password)
        if (error) {
          console.error('❌ Erro de login:', error.message)
          setError(error.message || 'Email ou senha incorretos')
        } else {
          console.log('✅ Login bem-sucedido!')
          setSuccess('Login realizado com sucesso!')
          setTimeout(() => onClose(), 1000)
        }
      } else if (mode === 'register') {
        const { error } = await signUp(email, password)
        if (error) {
          console.error('❌ Erro de cadastro:', error.message)
          // Tratar erros específicos
          if (error.message.includes('User already registered')) {
            setError('Este email já está cadastrado. Tente fazer login.')
          } else if (error.message.includes('Password should be at least')) {
            setError('A senha deve ter pelo menos 6 caracteres.')
          } else if (error.message.includes('Invalid API key')) {
            setError('Erro de configuração. Verifique as credenciais do Supabase.')
          } else {
            setError(`Erro ao criar conta: ${error.message}`)
          }
        } else {
          console.log('✅ Cadastro bem-sucedido!')
          setSuccess('Conta criada com sucesso! Você já pode fazer login.')
          setMode('login')
          setPassword('')
          setConfirmPassword('')
        }
      } else if (mode === 'reset') {
        const { error } = await resetPassword(email)
        if (error) {
          console.error('❌ Erro no reset:', error.message)
          setError(`Erro ao enviar email: ${error.message}`)
        } else {
          console.log('✅ Reset enviado!')
          setSuccess('Email de recuperação enviado! Verifique sua caixa de entrada.')
          setMode('login')
        }
      }
    } catch (err) {
      console.error('💥 Erro inesperado:', err)
      setError('Erro inesperado. Verifique sua conexão e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const getTitle = () => {
    switch (mode) {
      case 'login': return 'Entrar na sua conta'
      case 'register': return 'Criar nova conta'
      case 'reset': return 'Recuperar senha'
    }
  }

  const getSubmitText = () => {
    if (loading) return 'Carregando...'
    switch (mode) {
      case 'login': return 'Entrar'
      case 'register': return 'Criar conta'
      case 'reset': return 'Enviar email'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{getTitle()}</h2>
          <p className="text-gray-600">
            {mode === 'login' && 'Bem-vindo de volta ao Finnko'}
            {mode === 'register' && 'Junte-se ao Finnko e gerencie suas finanças'}
            {mode === 'reset' && 'Digite seu email para receber as instruções'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center text-red-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center text-green-800">
            <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={loading}
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha"
                  className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Confirmar senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirme sua senha"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={loading}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {getSubmitText()}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600">
          {mode === 'login' && (
            <>
              <p>
                Não tem uma conta?{' '}
                <button
                  onClick={() => handleModeChange('register')}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                  disabled={loading}
                >
                  Criar conta
                </button>
              </p>
              <p className="mt-2">
                Esqueceu sua senha?{' '}
                <button
                  onClick={() => handleModeChange('reset')}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                  disabled={loading}
                >
                  Recuperar
                </button>
              </p>
            </>
          )}

          {mode === 'register' && (
            <p>
              Já tem uma conta?{' '}
              <button
                onClick={() => handleModeChange('login')}
                className="text-blue-600 hover:text-blue-700 font-medium"
                disabled={loading}
              >
                Fazer login
              </button>
            </p>
          )}

          {mode === 'reset' && (
            <p>
              Lembrou da senha?{' '}
              <button
                onClick={() => handleModeChange('login')}
                className="text-blue-600 hover:text-blue-700 font-medium"
                disabled={loading}
              >
                Fazer login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default LoginModal