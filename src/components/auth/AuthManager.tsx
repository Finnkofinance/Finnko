import React, { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import LoginModal from './LoginModal'
import CadastroCompleto from './CadastroCompleto'
import { User, ArrowLeft } from 'lucide-react'

type AuthView = 'login' | 'cadastro-completo'

const AuthManager: React.FC = () => {
  const { user, loading } = useAuth()
  const [currentView, setCurrentView] = useState<AuthView>('login')

  // Se usuário já está logado, não mostra nada (o AppSupabase vai renderizar o dashboard)
  if (user) {
    return null
  }

  // Tela de loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Verificando autenticação...</p>
        </div>
      </div>
    )
  }

  // Renderizar view de login simples
  if (currentView === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              💰 Finnko
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Sua plataforma de gestão financeira pessoal
            </p>
          </div>

          {/* Modal de Login sempre visível */}
          <LoginModal isOpen={true} onClose={() => {}} />

          {/* Botão para cadastro completo */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Primeira vez no Finnko?
            </p>
            <button
              onClick={() => setCurrentView('cadastro-completo')}
              className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
            >
              <User className="w-5 h-5 mr-2" />
              Fazer Cadastro Completo
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Preencha seus dados pessoais e objetivos financeiros
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Renderizar view de cadastro completo
  if (currentView === 'cadastro-completo') {
    return (
      <div>
        {/* Botão voltar */}
        <div className="fixed top-4 left-4 z-50">
          <button
            onClick={() => setCurrentView('login')}
            className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Login
          </button>
        </div>

        <CadastroCompleto />
      </div>
    )
  }

  return null
}

export default AuthManager