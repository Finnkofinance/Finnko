import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Play, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const TesteConexaoManual: React.FC = () => {
  const [resultados, setResultados] = useState<string[]>([]);
  const [testando, setTestando] = useState(false);

  const addLog = (message: string) => {
    setResultados(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testeCompleto = async () => {
    setTestando(true);
    setResultados([]);

    addLog('🚀 INICIANDO TESTE COMPLETO DE CONEXÃO');

    try {
      // 1. Verificar variáveis de ambiente
      addLog('--- TESTE 1: Variáveis de Ambiente ---');
      const url = import.meta.env.VITE_SUPABASE_URL;
      const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      addLog(`URL: ${url}`);
      addLog(`Key primeiros chars: ${key?.substring(0, 30)}...`);
      addLog(`URL válida: ${url?.includes('supabase.co')}`);
      addLog(`Key válida: ${key?.startsWith('eyJ')}`);

      // 2. Testar fetch manual
      addLog('--- TESTE 2: Fetch Manual ---');
      try {
        const response = await fetch(`${url}/rest/v1/`, {
          headers: {
            'apikey': key,
            'Authorization': `Bearer ${key}`
          }
        });
        addLog(`Status HTTP: ${response.status}`);
        addLog(`Resposta OK: ${response.ok}`);
        
        if (!response.ok) {
          const text = await response.text();
          addLog(`Erro na resposta: ${text}`);
        }
      } catch (fetchErr) {
        addLog(`❌ Erro no fetch: ${fetchErr}`);
      }

      // 3. Testar cliente Supabase
      addLog('--- TESTE 3: Cliente Supabase ---');
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          addLog(`❌ Erro getSession: ${sessionError.message}`);
        } else {
          addLog(`✅ getSession funcionou`);
          addLog(`Sessão ativa: ${!!sessionData.session}`);
        }
      } catch (supabaseErr) {
        addLog(`❌ Erro cliente Supabase: ${supabaseErr}`);
      }

      // 4. Testar signup de teste
      addLog('--- TESTE 4: Signup de Teste ---');
      const emailTeste = `teste_${Date.now()}@exemplo.com`;
      try {
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email: emailTeste,
          password: '123456'
        });
        
        if (signupError) {
          addLog(`❌ Erro signup: ${signupError.message}`);
          
          if (signupError.message.includes('Invalid API key')) {
            addLog('🚨 DIAGNÓSTICO: Problema com chave API!');
            addLog('- Verificar VITE_SUPABASE_ANON_KEY no .env.local');
            addLog('- Reiniciar servidor obrigatoriamente');
            addLog('- Verificar credenciais no Supabase Dashboard');
          }
        } else {
          addLog(`✅ Signup funcionou para: ${emailTeste}`);
          addLog(`User ID: ${signupData.user?.id}`);
        }
      } catch (signupErr) {
        addLog(`❌ Erro crítico signup: ${signupErr}`);
      }

      // 5. Testar API REST
      addLog('--- TESTE 5: API REST ---');
      try {
        const { data: restData, error: restError } = await supabase
          .from('categoria')
          .select('count')
          .limit(1);
        
        if (restError) {
          addLog(`⚠️ Erro REST: ${restError.message} (pode ser normal se tabela não existir)`);
        } else {
          addLog(`✅ API REST respondeu`);
        }
      } catch (restErr) {
        addLog(`❌ Erro REST: ${restErr}`);
      }

    } catch (err) {
      addLog(`💥 Erro geral: ${err}`);
    }

    addLog('🏁 TESTE COMPLETO FINALIZADO');
    setTestando(false);
  };

  const limparLogs = () => {
    setResultados([]);
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Teste Manual de Conexão Supabase
          </h3>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={testeCompleto}
            disabled={testando}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-sm rounded-lg transition-colors"
          >
            <Play className={`w-4 h-4 ${testando ? 'animate-spin' : ''}`} />
            <span>{testando ? 'Testando...' : 'Executar Teste'}</span>
          </button>
          
          <button
            onClick={limparLogs}
            className="px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm rounded-lg transition-colors"
          >
            Limpar
          </button>
        </div>
      </div>

      {/* Resultados */}
      {resultados.length > 0 && (
        <div className="max-h-96 overflow-y-auto bg-gray-100 dark:bg-gray-700 rounded p-3">
          <div className="space-y-1">
            {resultados.map((resultado, index) => (
              <div key={index} className="text-xs font-mono text-gray-700 dark:text-gray-300">
                {resultado.includes('❌') && (
                  <span className="text-red-600 dark:text-red-400">{resultado}</span>
                )}
                {resultado.includes('✅') && (
                  <span className="text-green-600 dark:text-green-400">{resultado}</span>
                )}
                {resultado.includes('⚠️') && (
                  <span className="text-yellow-600 dark:text-yellow-400">{resultado}</span>
                )}
                {resultado.includes('🚨') && (
                  <span className="text-red-700 dark:text-red-300 font-bold">{resultado}</span>
                )}
                {!resultado.includes('❌') && !resultado.includes('✅') && !resultado.includes('⚠️') && !resultado.includes('🚨') && (
                  <span>{resultado}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instruções */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
          Este teste verifica se o Supabase está configurado corretamente:
        </p>
        <ul className="text-xs text-gray-500 dark:text-gray-500 space-y-1">
          <li>• Variáveis de ambiente carregadas</li>
          <li>• Conexão HTTP direta</li>
          <li>• Cliente Supabase funcional</li>
          <li>• Capacidade de criar usuários</li>
          <li>• API REST respondendo</li>
        </ul>
      </div>
    </div>
  );
};

export default TesteConexaoManual;