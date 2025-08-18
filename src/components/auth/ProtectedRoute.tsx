import React from 'react'
import { useAuth } from '../../contexts/AuthContext'
import AuthManager from './AuthManager'

interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth()

  // Show loading spinner while checking authentication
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

  // If user is not authenticated, show auth manager
  if (!user) {
    return <AuthManager />
  }

  // User is authenticated, render the protected content
  return <>{children}</>
}

export default ProtectedRoute