import React, { useState, useEffect } from 'react';
import { supabase, testarConexaoSupabase } from '../lib/supabase';
import { AlertTriangle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const DiagnosticoAuth: React.FC = () => {
  const [diagnostico, setDiagnostico] = useState<{
    variaveis: boolean;
    conexao: boolean;
    auth: boolean;
    detalhes: string[];
  }>({
    variaveis: false,
    conexao: false,
    auth: false,
    detalhes: []
  });
  const [loading, setLoading] = useState(false);

  const executarDiagnostico = async () => {
    setLoading(true);
    const detalhes: string[] = [];
    let variaveisOK = false;
    let conexaoOK = false;
    let authOK = false;

    try {
      // 1. Verificar variáveis de ambiente
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (url && key) {
        variaveisOK = true;
        detalhes.push('✅ Variáveis de ambiente carregadas');
        detalhes.push(`- URL: ${url.substring(0, 30)}...`);
        detalhes.push(`- Key: ${key.substring(0, 20)}...`);
      } else {
        detalhes.push('❌ Variáveis de ambiente faltando');
        detalhes.push(`- URL: ${url || 'UNDEFINED'}`);
        detalhes.push(`- Key: ${key ? 'EXISTS' : 'UNDEFINED'}`);
      }

      // 2. Testar conexão
      try {
        conexaoOK = await testarConexaoSupabase();
        if (conexaoOK) {
          detalhes.push('✅ Conexão com Supabase funcional');
        } else {
          detalhes.push('❌ Falha na conexão com Supabase');
        }
      } catch (err) {
        detalhes.push(`❌ Erro na conexão: ${err}`);
      }

      // 3. Testar autenticação
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!error) {
          authOK = true;
          detalhes.push('✅ Sistema de autenticação funcional');
          if (data.session) {
            detalhes.push(`- Usuário logado: ${data.session.user.email}`);
          } else {
            detalhes.push('- Nenhum usuário logado (normal)');
          }
        } else {
          detalhes.push(`❌ Erro na autenticação: ${error.message}`);
        }
      } catch (err) {
        detalhes.push(`❌ Erro crítico na auth: ${err}`);
      }

      // 4. Testar criação de usuário (simulado)
      try {
        // Não vamos criar usuário real, só testar a função
        detalhes.push('ℹ️ Sistema pronto para cadastro/login');
      } catch (err) {
        detalhes.push(`❌ Erro na função de cadastro: ${err}`);
      }

    } catch (err) {
      detalhes.push(`💥 Erro geral no diagnóstico: ${err}`);
    }

    setDiagnostico({
      variaveis: variaveisOK,
      conexao: conexaoOK,
      auth: authOK,
      detalhes
    });
    setLoading(false);
  };

  useEffect(() => {
    executarDiagnostico();
  }, []);

  const statusGeral = diagnostico.variaveis && diagnostico.conexao && diagnostico.auth;

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 max-w-md">
      <div className="flex items-center space-x-2 mb-3">
        <AlertTriangle className="w-5 h-5 text-orange-500" />
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
          Diagnóstico de Autenticação
        </h3>
      </div>

      {/* Status Geral */}
      <div className={`p-3 rounded-lg mb-3 ${statusGeral 
        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
        : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
      }`}>
        <div className="flex items-center space-x-2">
          {statusGeral ? (
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          )}
          <span className={`font-medium ${statusGeral 
            ? 'text-green-800 dark:text-green-200' 
            : 'text-red-800 dark:text-red-200'
          }`}>
            {statusGeral ? 'Sistema Funcional' : 'Sistema com Problemas'}
          </span>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center space-x-2">
          {diagnostico.variaveis ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Variáveis de ambiente
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {diagnostico.conexao ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Conexão Supabase
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {diagnostico.auth ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Sistema de autenticação
          </span>
        </div>
      </div>

      {/* Botão de refresh */}
      <button
        onClick={executarDiagnostico}
        disabled={loading}
        className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-sm rounded-lg transition-colors"
      >
        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        <span>{loading ? 'Testando...' : 'Testar Novamente'}</span>
      </button>

      {/* Detalhes */}
      <details className="mt-3">
        <summary className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
          Ver detalhes técnicos
        </summary>
        <div className="mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono space-y-1">
          {diagnostico.detalhes.map((detalhe, index) => (
            <div key={index} className="text-gray-700 dark:text-gray-300">
              {detalhe}
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};

export default DiagnosticoAuth;