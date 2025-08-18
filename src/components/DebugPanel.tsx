import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Bug, ChevronDown, ChevronUp } from 'lucide-react';

const DebugPanel: React.FC = () => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  const addLog = (message: string) => {
    setDebugLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const debugLogout = async () => {
    try {
      addLog('=== INICIANDO DEBUG LOGOUT ===');
      
      // Verificar sessão atual
      const { data: sessionBefore } = await supabase.auth.getSession();
      addLog(`Sessão antes logout: ${!!sessionBefore?.session ? 'ATIVA' : 'INATIVA'}`);
      addLog(`User ID antes: ${sessionBefore?.session?.user?.id || 'NULL'}`);
      addLog(`Email antes: ${sessionBefore?.session?.user?.email || 'NULL'}`);
      
      // Tentar logout
      addLog('Executando signOut...');
      const { error } = await supabase.auth.signOut();
      addLog(`Erro no logout: ${error ? error.message : 'NENHUM'}`);
      
      // Verificar sessão após logout
      const { data: sessionAfter } = await supabase.auth.getSession();
      addLog(`Sessão após logout: ${!!sessionAfter?.session ? 'AINDA ATIVA' : 'DESCONECTADA'}`);
      addLog(`User ID após: ${sessionAfter?.session?.user?.id || 'NULL'}`);
      
      addLog('=== FIM DEBUG LOGOUT ===');
      
    } catch (err) {
      addLog(`ERRO CRÍTICO: ${err}`);
    }
  };

  const clearDebugLog = () => {
    setDebugLog([]);
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-w-md">
      {/* Header */}
      <div 
        className="p-3 bg-blue-50 dark:bg-blue-900 border-b border-gray-200 dark:border-gray-700 rounded-t-lg cursor-pointer flex items-center justify-between"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center space-x-2">
          <Bug className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium text-blue-800 dark:text-blue-200">Debug Panel</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        )}
      </div>

      {/* Content */}
      {isOpen && (
        <div className="p-3 space-y-3">
          {/* User Info */}
          <div className="text-xs text-gray-600 dark:text-gray-400">
            <div>Usuário: {user.email}</div>
            <div>ID: {user.id}</div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <button
              onClick={debugLogout}
              className="w-full px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded"
            >
              Debug Logout
            </button>
            
            <div className="flex space-x-2">
              <button
                onClick={signOut}
                className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-xs rounded"
              >
                Logout Real
              </button>
              
              <button
                onClick={clearDebugLog}
                className="flex-1 px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded"
              >
                Limpar Log
              </button>
            </div>
          </div>

          {/* Debug Log */}
          {debugLog.length > 0 && (
            <div className="max-h-40 overflow-y-auto bg-gray-100 dark:bg-gray-700 rounded p-2">
              <div className="text-xs text-gray-700 dark:text-gray-300 space-y-1">
                {debugLog.map((log, index) => (
                  <div key={index} className="font-mono">{log}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DebugPanel;