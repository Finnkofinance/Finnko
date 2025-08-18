-- =====================================================
-- CONFIGURAÇÃO COMPLETA DO BANCO DE DADOS FINNKO
-- Execute este SQL no Supabase SQL Editor
-- =====================================================

-- 1. CRIAR TABELA DE USUÁRIOS
-- =====================================================
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR NOT NULL UNIQUE,
  nome_completo VARCHAR NOT NULL,
  data_nascimento VARCHAR NOT NULL,
  telefone VARCHAR NOT NULL,
  sexo VARCHAR NOT NULL CHECK (sexo IN ('Masculino', 'Feminino', 'Outro', 'Prefiro não informar')),
  brasileiro BOOLEAN DEFAULT false,
  objetivo_financeiro TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. HABILITAR RLS NA TABELA USUARIOS
-- =====================================================
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- 3. CRIAR POLÍTICAS RLS PARA USUARIOS
-- =====================================================
-- Usuários podem ver e editar apenas seu próprio perfil
CREATE POLICY "Usuários podem ver próprio perfil" ON usuarios
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir próprio perfil" ON usuarios
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar próprio perfil" ON usuarios
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Usuários podem deletar próprio perfil" ON usuarios
  FOR DELETE USING (auth.uid() = id);

-- 4. INSERIR 33 CATEGORIAS GLOBAIS
-- =====================================================

-- Inserir categorias globais (disponíveis para todos os usuários)
INSERT INTO categoria (nome, tipo, sistema, user_id, created_at) VALUES

-- ENTRADAS (10 categorias)
('Salário', 'Entrada', false, NULL, NOW()),
('Hora Extra', 'Entrada', false, NULL, NOW()),
('13º Salário', 'Entrada', false, NULL, NOW()),
('Férias', 'Entrada', false, NULL, NOW()),
('Bonificação', 'Entrada', false, NULL, NOW()),
('Aluguel Recebido', 'Entrada', false, NULL, NOW()),
('Pró Labore', 'Entrada', false, NULL, NOW()),
('Distribuição de Lucros', 'Entrada', false, NULL, NOW()),
('Rendimento de Investimentos', 'Entrada', false, NULL, NOW()),
('Outras Entradas', 'Entrada', false, NULL, NOW()),

-- SAÍDAS (13 categorias)
('Dízimo e Ofertas', 'Saida', false, NULL, NOW()),
('Moradia', 'Saida', false, NULL, NOW()),
('Alimentação', 'Saida', false, NULL, NOW()),
('Transporte', 'Saida', false, NULL, NOW()),
('Saúde', 'Saida', false, NULL, NOW()),
('Educação', 'Saida', false, NULL, NOW()),
('Lazer e Entretenimento', 'Saida', false, NULL, NOW()),
('Dívidas e Obrigações', 'Saida', false, NULL, NOW()),
('Impostos e Taxas', 'Saida', false, NULL, NOW()),
('Despesas Pessoais', 'Saida', false, NULL, NOW()),
('Presentes', 'Saida', false, NULL, NOW()),
('Pet', 'Saida', false, NULL, NOW()),
('Outras Despesas', 'Saida', false, NULL, NOW()),

-- INVESTIMENTOS (7 categorias)
('Reserva para Férias', 'Investimento', false, NULL, NOW()),
('Troca de Carro', 'Investimento', false, NULL, NOW()),
('Reforma da Casa', 'Investimento', false, NULL, NOW()),
('Fundo de Reserva', 'Investimento', false, NULL, NOW()),
('Investimento 1', 'Investimento', false, NULL, NOW()),
('Serviços', 'Investimento', false, NULL, NOW()),
('Serviços 2', 'Investimento', false, NULL, NOW()),

-- SISTEMA (3 categorias - não editáveis)
('Transferência', 'Transferencia', true, NULL, NOW()),
('Saldo Inicial', 'Transferencia', true, NULL, NOW()),
('Pagamento de Cartão', 'Transferencia', true, NULL, NOW())

ON CONFLICT (nome, tipo) DO NOTHING;

-- 5. CRIAR FUNÇÃO PARA ATUALIZAR TIMESTAMP
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language plpgsql;

-- 6. CRIAR TRIGGER PARA ATUALIZAR updated_at AUTOMATICAMENTE
-- =====================================================
CREATE TRIGGER update_usuarios_updated_at
  BEFORE UPDATE ON usuarios
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. VERIFICAR SE TODAS AS CATEGORIAS FORAM INSERIDAS
-- =====================================================
SELECT 
  tipo,
  COUNT(*) as quantidade
FROM categoria 
WHERE user_id IS NULL
GROUP BY tipo
ORDER BY tipo;

-- Deve retornar:
-- Entrada: 10
-- Investimento: 7
-- Saida: 13
-- Transferencia: 3
-- Total: 33 categorias

-- 8. FUNÇÃO AUXILIAR PARA BUSCAR DADOS COMPLETOS DO USUÁRIO
-- =====================================================
CREATE OR REPLACE FUNCTION buscar_dados_usuario(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'perfil', (
      SELECT row_to_json(u) 
      FROM usuarios u 
      WHERE u.id = user_uuid
    ),
    'contas', (
      SELECT COALESCE(json_agg(cb), '[]'::json)
      FROM conta_bancaria cb 
      WHERE cb.user_id = user_uuid
    ),
    'transacoes', (
      SELECT COALESCE(json_agg(tb), '[]'::json)
      FROM transacao_banco tb 
      WHERE tb.user_id = user_uuid
    ),
    'categorias', (
      SELECT COALESCE(json_agg(c), '[]'::json)
      FROM categoria c 
      WHERE c.user_id IS NULL OR c.user_id = user_uuid
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 9. CONFIGURAÇÃO DE AUTENTICAÇÃO NO SUPABASE
-- =====================================================
-- EXECUTAR NO DASHBOARD DO SUPABASE (Authentication > Settings):

-- ✅ Enable email confirmations: DESABILITAR (para facilitar testes)
-- ✅ Enable phone confirmations: DESABILITAR  
-- ✅ Enable custom SMTP: DESABILITAR (usar padrão)
-- ✅ Site URL: http://localhost:5177 (ou sua URL local)
-- ✅ Redirect URLs: http://localhost:5177/** 

-- 10. QUERY PARA VERIFICAR ESTRUTURA CRIADA
-- =====================================================
-- Verificar tabela usuarios
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'usuarios'
ORDER BY ordinal_position;

-- Verificar políticas RLS
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename = 'usuarios';

-- Contar categorias globais
SELECT 
  'Total categorias globais' as descrição,
  COUNT(*) as quantidade
FROM categoria 
WHERE user_id IS NULL;

-- =====================================================
-- INSTRUÇÕES DE USO:
-- =====================================================

-- 1. Copie e cole este SQL completo no Supabase SQL Editor
-- 2. Execute o código
-- 3. Verifique se todas as 33 categorias foram criadas
-- 4. Teste o cadastro de um usuário na aplicação
-- 5. Verifique se o perfil foi salvo corretamente

-- =====================================================
-- QUERIES ÚTEIS PARA DEBUG:
-- =====================================================

-- Ver todos os usuários cadastrados:
-- SELECT * FROM usuarios;

-- Ver todas as categorias:
-- SELECT nome, tipo, sistema FROM categoria WHERE user_id IS NULL ORDER BY tipo, nome;

-- Buscar dados completos de um usuário:
-- SELECT buscar_dados_usuario('UUID_DO_USUARIO_AQUI');

-- Limpar dados de teste (CUIDADO - Remove TODOS os usuários):
-- DELETE FROM usuarios;
-- DELETE FROM conta_bancaria;
-- DELETE FROM transacao_banco;
-- DELETE FROM categoria WHERE user_id IS NOT NULL;

-- =====================================================
-- FIM DO SCRIPT DE CONFIGURAÇÃO
-- =====================================================