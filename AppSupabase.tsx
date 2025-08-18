import React from 'react'
import { AuthProvider } from './src/contexts/AuthContext'
import { ProtectedRoute } from './src/components/auth'
import App from './App'

const AppSupabase: React.FC = () => {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    </AuthProvider>
  )
}

export default AppSupabase