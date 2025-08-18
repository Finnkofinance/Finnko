import React from 'react'
import { AuthProvider } from './src/contexts/AuthContext'
import { ProtectedRoute } from './src/components/auth'
import AppNew from './AppNew'

const AppSupabase: React.FC = () => {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <AppNew />
      </ProtectedRoute>
    </AuthProvider>
  )
}

export default AppSupabase