import React, { useState, useMemo, useEffect } from 'react';
import { Sun, Moon, AlertTriangle, Info, ChevronDown, Check, X, LogOut } from 'lucide-react';

import Sidebar from './components/Sidebar';
import HeaderNew from './components/HeaderNew';
import BottomNav from './components/BottomNav';
import ContasExtratoPage from './pages/ContasExtratoPage';
import FluxoCaixaPage from './pages/FluxoCaixaPage';
import CartoesPage from './pages/CartoesPage';
import ResumoPage from './pages/ResumoPage';
import InvestimentosPage from './pages/InvestimentosPage';
import PerfilPage from './pages/PerfilPage';
import CalculadoraJurosCompostosPage from './pages/CalculadoraJurosCompostosPage';
import CalculadoraReservaEmergenciaPage from './pages/CalculadoraReservaEmergenciaPage';
import Toast from './components/Toast';
import ConfirmationModal, { ConfirmationModalData } from './components/ConfirmationModal';
import Modal from './components/Modal';
import NovaTransacaoModal from './components/NovaTransacaoModal';
import EditarTransacaoModal from './components/EditarTransacaoModal';
import EditarTransferenciaModal from './components/EditarTransferenciaModal';
import NovaCompraCartaoModal from './components/NovaCompraCartaoModal';
import EditarCompraCartaoModal from './components/EditarCompraCartaoModal';
import ImageCropModal from './components/ImageCropModal';
import SearchModal from './components/SearchModal';

// Supabase imports
import { useAuth } from './src/contexts/AuthContext';
import { useCategorias, useContas, useTransacoes } from './src/hooks';
import DebugPanel from './src/components/DebugPanel';
import { buscarDadosUsuario, getStatusUsuario } from './src/utils/userData';
import { garantirCategoriasGlobais, estatisticasCategoriasGlobais } from './src/utils/categoriasGlobais';

import { Page, ContaBancaria, TransacaoBanco, Cartao, Categoria, CompraCartao, ParcelaCartao, TipoCategoria, ModalState, NavigationState, ObjetivoInvestimento, Settings } from './types';
import { CORES_CARTAO } from './constants';
import { formatCurrency, computeFirstCompetency, addMonths, ymToISOFirstDay, splitInstallments, parseBrDate, parseCurrency, formatDate, calculateSaldo } from './utils/format';

// Custom hook for persisting UI state to localStorage (non-data states only)
function usePersistentState<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [state, setState] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error(`Error setting localStorage key "${key}":`, error);
        }
    }, [key, state]);

    return [state, setState];
}

const AppNew: React.FC = () => {
    // Auth context
    const { user, signOut } = useAuth();
    
    // Supabase hooks for real data
    const { categorias, loading: categoriasLoading, error: categoriasError, createCategoria, updateCategoria, deleteCategoria } = useCategorias();
    const { contas, loading: contasLoading, error: contasError, createConta, updateConta, deleteConta, getSaldoAtual } = useContas();
    const { transacoes, loading: transacoesLoading, error: transacoesError, createTransacao, updateTransacao, deleteTransacao } = useTransacoes();

    // Page navigation
    const [currentPage, setCurrentPage] = useState<Page>('resumo');
    const [navigationState, setNavigationState] = useState<NavigationState | null>(null);

    // Feedback System State
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [confirmation, setConfirmation] = useState<ConfirmationModalData | null>(null);
    const [modalState, setModalState] = useState<ModalState>({ modal: null, data: null });
    
    // Mock data for items not yet migrated to Supabase (temporary)
    const [cartoes, setCartoes] = usePersistentState<Cartao[]>('cartoes', []);
    const [compras, setCompras] = usePersistentState<CompraCartao[]>('compras', []);
    const [parcelas, setParcelas] = usePersistentState<ParcelaCartao[]>('parcelas', []);
    const [objetivos, setObjetivos] = usePersistentState<ObjetivoInvestimento[]>('objetivos', []);
    
    // UI State (keep in localStorage)
    const [profilePicture, setProfilePicture] = usePersistentState<string | null>('profilePicture', null);
    const [settings, setSettings] = usePersistentState<Settings>('settings', { showPercentageChange: false });
    const [imageToCrop, setImageToCrop] = useState<string | null>(null);
    const [theme, setTheme] = usePersistentState<'light' | 'dark'>('theme', 'dark');
    
    // Search state
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Global navigation/view state
    const [selectedViewId, setSelectedViewId] = useState<'all' | string>('all');
    const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));

    // Loading state
    const isLoading = categoriasLoading || contasLoading || transacoesLoading;

    // ========== INICIALIZAÇÃO DO SISTEMA ==========
    useEffect(() => {
        const inicializarSistema = async () => {
            if (!user?.id) return;

            try {
                console.log('🚀 Inicializando sistema para usuário:', user.email);

                // 1. Garantir que categorias globais existem
                console.log('🏷️ Verificando categorias globais...');
                const categoriasOK = await garantirCategoriasGlobais();
                
                if (categoriasOK) {
                    console.log('✅ Categorias globais configuradas');
                    
                    // Log das estatísticas
                    const stats = await estatisticasCategoriasGlobais();
                    if (stats) {
                        console.log('📊 Estatísticas das categorias:', stats);
                    }
                } else {
                    console.warn('⚠️ Problema ao configurar categorias globais');
                    showToast('Aviso: Algumas categorias podem não estar disponíveis', 'info');
                }

                // 2. Buscar status completo do usuário
                console.log('👤 Analisando status do usuário...');
                const statusUsuario = await getStatusUsuario(user.id);
                
                if (statusUsuario) {
                    console.log('📈 Status do usuário:', statusUsuario);
                    
                    // Mostrar mensagem de boas-vindas para usuários novos
                    if (statusUsuario.isNovo && !statusUsuario.temDados) {
                        showToast(`Bem-vindo ao Finnko, ${user.email}! Comece criando uma conta bancária.`, 'info');
                    } else if (statusUsuario.perfil.existe) {
                        showToast(`Bem-vindo de volta, ${statusUsuario.perfil.nomeCompleto}!`, 'success');
                    }
                }

                console.log('✅ Sistema inicializado com sucesso!');

            } catch (error) {
                console.error('💥 Erro na inicialização do sistema:', error);
                showToast('Erro na inicialização. Algumas funcionalidades podem não funcionar corretamente.', 'error');
            }
        };

        // Executar inicialização após um breve delay para garantir que tudo carregou
        const timer = setTimeout(inicializarSistema, 1000);
        
        return () => clearTimeout(timer);
    }, [user?.id]); // Executar quando usuário mudar

    const openModal = (modal: string, data: any = null) => {
        setModalState({ modal, data });
    };

    const closeModal = () => {
        setModalState({ modal: null, data: null });
    };

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
    }, [theme]);

    const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        setToast({ message, type });
    };
    
    const setCurrentPageWithNavReset = (page: Page, state: NavigationState | null = null) => {
        if (page === 'categorias-nav') {
            setCurrentPage('perfil');
            setNavigationState({ viewId: 'categorias' });
        } else {
            setCurrentPage(page);
            setNavigationState(state);
        }
        
        if (page !== 'contas-extrato' && page !== 'cartoes') {
            setSelectedViewId('all');
        }
    };
    
    // Logout function
    const handleLogout = async () => {
        try {
            console.log('🔄 Iniciando logout...');
            
            // Show confirmation
            setConfirmation({
                title: 'Sair da conta',
                message: 'Tem certeza que deseja sair da sua conta?',
                onConfirm: async () => {
                    try {
                        await signOut();
                        console.log('✅ Logout realizado com sucesso');
                        showToast('Você saiu da sua conta', 'success');
                    } catch (error) {
                        console.error('❌ Erro no logout:', error);
                        showToast('Erro ao sair da conta', 'error');
                    }
                },
                onCancel: () => {
                    console.log('Logout cancelado');
                }
            });
        } catch (error) {
            console.error('💥 Erro inesperado no logout:', error);
            showToast('Erro inesperado ao sair', 'error');
        }
    };
    
    // --- Data Management Functions (using Supabase) ---

    const handleAddConta = async (contaData: { nome: string; saldo_inicial: number; ativo: boolean; data_inicial: string; cor: string; }) => {
        try {
            console.log('🔄 Criando conta:', contaData.nome);
            
            const newConta = await createConta(contaData);
            if (newConta) {
                // Create initial balance transaction
                const categoriasSistema = categorias.filter(c => c.sistema && c.nome === 'Saldo Inicial');
                if (categoriasSistema.length > 0) {
                    await createTransacao({
                        conta_id: newConta.id,
                        categoria_id: categoriasSistema[0].id,
                        data: contaData.data_inicial,
                        valor: contaData.saldo_inicial,
                        tipo: 'Transferencia',
                        descricao: 'Saldo inicial da conta',
                        previsto: false,
                        realizado: true,
                        meta_saldo_inicial: true,
                        meta_pagamento: false
                    });
                }
                
                showToast(`Conta "${newConta.nome}" criada!`, 'success');
                return newConta;
            } else {
                showToast('Erro ao criar conta', 'error');
                return null;
            }
        } catch (error) {
            console.error('❌ Erro ao criar conta:', error);
            showToast('Erro ao criar conta', 'error');
            return null;
        }
    };

    const handleUpdateConta = async (contaId: string, updates: Partial<ContaBancaria>) => {
        try {
            console.log('🔄 Atualizando conta:', contaId);
            
            const updatedConta = await updateConta(contaId, updates);
            if (updatedConta) {
                showToast('Conta atualizada!', 'success');
                return updatedConta;
            } else {
                showToast('Erro ao atualizar conta', 'error');
                return null;
            }
        } catch (error) {
            console.error('❌ Erro ao atualizar conta:', error);
            showToast('Erro ao atualizar conta', 'error');
            return null;
        }
    };

    const handleDeleteConta = async (contaId: string) => {
        try {
            console.log('🔄 Deletando conta:', contaId);
            
            const success = await deleteConta(contaId);
            if (success) {
                showToast('Conta deletada!', 'success');
                return true;
            } else {
                showToast('Erro ao deletar conta', 'error');
                return false;
            }
        } catch (error) {
            console.error('❌ Erro ao deletar conta:', error);
            showToast('Erro ao deletar conta', 'error');
            return false;
        }
    };

    // Show loading while data is being fetched
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando seus dados...</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">Usuário: {user?.email}</p>
                </div>
            </div>
        );
    }

    // Show error if critical data failed to load
    if (categoriasError || contasError || transacoesError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center max-w-md">
                    <AlertTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        Erro ao carregar dados
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                        {categoriasError || contasError || transacoesError}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                    >
                        Tentar novamente
                    </button>
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                            onClick={handleLogout}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm flex items-center mx-auto"
                        >
                            <LogOut className="w-4 h-4 mr-1" />
                            Sair da conta
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Debug info (temporary)
    console.log('📊 Sistema Finnko Status:');
    console.log('- Usuário:', user?.email);
    console.log('- User ID:', user?.id);
    console.log('- Categorias:', categorias.length);
    console.log('- Contas:', contas.length);
    console.log('- Transações:', transacoes.length);
    console.log('- Loading:', { categoriasLoading, contasLoading, transacoesLoading });

    // Main app content
    return (
        <div className="h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
            {/* Debug info for development */}
            <div className="fixed top-0 right-0 z-50 bg-blue-100 dark:bg-blue-900 p-2 text-xs rounded-bl max-w-xs">
                <div className="font-semibold text-blue-800 dark:text-blue-200">🚀 Finnko Sistema</div>
                <div className="text-blue-700 dark:text-blue-300">
                    <div>👤 {user?.email}</div>
                    <div>🏷️ Cat: {categorias.length} | 🏦 Contas: {contas.length} | 💰 Trans: {transacoes.length}</div>
                    <div className="flex items-center mt-1">
                        <div className={`w-2 h-2 rounded-full mr-1 ${isLoading ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                        <span>{isLoading ? 'Carregando...' : 'Sistema OK'}</span>
                    </div>
                </div>
                <button 
                    onClick={handleLogout}
                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 underline text-xs mt-1"
                >
                    Sair
                </button>
            </div>

            <div className="flex h-full">
                {/* Desktop Sidebar */}
                <div className="hidden lg:block">
                    <Sidebar 
                        currentPage={currentPage}
                        onPageChange={setCurrentPageWithNavReset}
                        onLogout={handleLogout} 
                    />
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Header */}
                    <HeaderNew 
                        currentPage={currentPage}
                        onToggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
                        theme={theme}
                        onSearch={() => setIsSearchModalOpen(true)}
                        onLogout={handleLogout}
                        profilePicture={profilePicture}
                    />

                    {/* Page Content */}
                    <main className="flex-1 overflow-auto p-4 lg:p-6">
                        {currentPage === 'resumo' && (
                            <ResumoPage 
                                contas={contas as any}
                                transacoes={transacoes as any}
                                categorias={categorias as any}
                                cartoes={cartoes}
                                compras={compras}
                                parcelas={parcelas}
                                selectedMonth={selectedMonth}
                                onMonthChange={setSelectedMonth}
                                settings={settings}
                            />
                        )}
                        {currentPage === 'contas-extrato' && (
                            <ContasExtratoPage 
                                contas={contas as any}
                                transacoes={transacoes as any}
                                categorias={categorias as any}
                                onAddConta={handleAddConta}
                                onUpdateConta={handleUpdateConta}
                                onDeleteConta={handleDeleteConta}
                                onOpenModal={openModal}
                                selectedViewId={selectedViewId}
                                onViewChange={setSelectedViewId}
                            />
                        )}
                        {currentPage === 'cartoes' && (
                            <CartoesPage 
                                cartoes={cartoes}
                                compras={compras}
                                parcelas={parcelas}
                                contas={contas}
                                categorias={categorias}
                                onAddCartao={(cartao) => setCartoes(prev => [...prev, cartao])}
                                onUpdateCartao={(cartaoId, updates) => {
                                    setCartoes(prev => prev.map(c => c.id === cartaoId ? { ...c, ...updates } : c));
                                }}
                                onDeleteCartao={(cartaoId) => {
                                    setCartoes(prev => prev.filter(c => c.id !== cartaoId));
                                }}
                                onOpenModal={openModal}
                                selectedViewId={selectedViewId}
                                onViewChange={setSelectedViewId}
                            />
                        )}
                        {currentPage === 'fluxo' && (
                            <FluxoCaixaPage 
                                transacoes={transacoes}
                                contas={contas}
                                categorias={categorias}
                                compras={compras}
                                parcelas={parcelas}
                                cartoes={cartoes}
                                selectedMonth={selectedMonth}
                                onMonthChange={setSelectedMonth}
                            />
                        )}
                        {currentPage === 'investimentos' && (
                            <InvestimentosPage 
                                objetivos={objetivos}
                                transacoes={transacoes}
                                categorias={categorias}
                                onAddObjetivo={(objetivo) => setObjetivos(prev => [...prev, objetivo])}
                                onUpdateObjetivo={(objetivoId, updates) => {
                                    setObjetivos(prev => prev.map(o => o.id === objetivoId ? { ...o, ...updates } : o));
                                }}
                                onDeleteObjetivo={(objetivoId) => {
                                    setObjetivos(prev => prev.filter(o => o.id !== objetivoId));
                                }}
                            />
                        )}
                        {currentPage === 'perfil' && (
                            <PerfilPage 
                                categorias={categorias}
                                contas={contas}
                                transacoes={transacoes}
                                settings={settings}
                                onSettingsChange={setSettings}
                                profilePicture={profilePicture}
                                onProfilePictureChange={setProfilePicture}
                                onImageCrop={setImageToCrop}
                                navigationState={navigationState}
                                onNavigationStateChange={setNavigationState}
                                onAddCategoria={async (categoria) => {
                                    const newCategoria = await createCategoria(categoria);
                                    if (newCategoria) {
                                        showToast(`Categoria "${newCategoria.nome}" criada!`, 'success');
                                    }
                                }}
                                onUpdateCategoria={async (categoriaId, updates) => {
                                    const updatedCategoria = await updateCategoria(categoriaId, updates);
                                    if (updatedCategoria) {
                                        showToast('Categoria atualizada!', 'success');
                                    }
                                }}
                                onDeleteCategoria={async (categoriaId) => {
                                    const success = await deleteCategoria(categoriaId);
                                    if (success) {
                                        showToast('Categoria deletada!', 'success');
                                    }
                                }}
                                userEmail={user?.email || ''}
                                onLogout={handleLogout}
                            />
                        )}
                    </main>

                    {/* Mobile Bottom Navigation */}
                    <div className="lg:hidden">
                        <BottomNav 
                            currentPage={currentPage}
                            onPageChange={setCurrentPageWithNavReset}
                        />
                    </div>
                </div>
            </div>

            {/* Modals and Overlays */}
            {toast && (
                <Toast 
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            {confirmation && (
                <ConfirmationModal 
                    {...confirmation}
                    onClose={() => setConfirmation(null)}
                />
            )}

            {imageToCrop && (
                <ImageCropModal 
                    imageSrc={imageToCrop}
                    onCropComplete={(croppedImage) => {
                        setProfilePicture(croppedImage);
                        setImageToCrop(null);
                        showToast('Foto de perfil atualizada!', 'success');
                    }}
                    onCancel={() => setImageToCrop(null)}
                />
            )}

            {isSearchModalOpen && (
                <SearchModal 
                    isOpen={isSearchModalOpen}
                    onClose={() => setIsSearchModalOpen(false)}
                    transacoes={transacoes}
                    compras={compras}
                    contas={contas}
                    cartoes={cartoes}
                    categorias={categorias}
                    onTransactionEdit={(transacao) => openModal('editTransaction', transacao)}
                    onCompraEdit={(compra) => openModal('editCompraCartao', compra)}
                />
            )}

            {/* Transaction Modals */}
            {modalState.modal === 'newTransaction' && (
                <Modal onClose={closeModal}>
                    <NovaTransacaoModal 
                        contas={contas}
                        categorias={categorias}
                        onSave={async (transacao) => {
                            const newTransacao = await createTransacao(transacao);
                            if (newTransacao) {
                                showToast('Transação criada!', 'success');
                                closeModal();
                            }
                        }}
                        onCancel={closeModal}
                    />
                </Modal>
            )}

            {modalState.modal === 'editTransaction' && modalState.data && (
                <Modal onClose={closeModal}>
                    <EditarTransacaoModal 
                        transacao={modalState.data}
                        contas={contas}
                        categorias={categorias}
                        onSave={async (transacaoId, updates) => {
                            const updatedTransacao = await updateTransacao(transacaoId, updates);
                            if (updatedTransacao) {
                                showToast('Transação atualizada!', 'success');
                                closeModal();
                            }
                        }}
                        onDelete={async (transacaoId) => {
                            const success = await deleteTransacao(transacaoId);
                            if (success) {
                                showToast('Transação deletada!', 'success');
                                closeModal();
                            }
                        }}
                        onCancel={closeModal}
                    />
                </Modal>
            )}

            {/* Debug Panel (development only) */}
            <DebugPanel />
        </div>
    );
};

export default AppNew;