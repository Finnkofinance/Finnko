import React, { useRef, useState, useEffect } from 'react';
import { Page } from '../types';
import { User, Pencil, Calendar, Search, Menu, Camera, Trash2, Settings, TrendingUp, Shield, Sun, Moon, BarChartBig, Upload, LogOut } from 'lucide-react';

interface HeaderProps {
  currentPage: Page;
  onToggleTheme: () => void;
  theme: 'light' | 'dark';
  onSearch: () => void;
  onLogout: () => void;
  profilePicture: string | null;
}

const HeaderNew: React.FC<HeaderProps> = ({ 
  currentPage,
  onToggleTheme, 
  theme, 
  onSearch, 
  onLogout,
  profilePicture 
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getPageTitle = (page: Page): string => {
    switch (page) {
      case 'resumo': return 'Resumo Financeiro';
      case 'contas-extrato': return 'Contas e Extrato';
      case 'cartoes': return 'Cartões de Crédito';
      case 'fluxo': return 'Fluxo de Caixa';
      case 'investimentos': return 'Investimentos';
      case 'perfil': return 'Perfil e Configurações';
      case 'categorias-nav': return 'Categorias';
      default: return 'Finnko';
    }
  };

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Page Title */}
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
            {getPageTitle(currentPage)}
          </h1>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-3">
          {/* Search Button */}
          <button
            onClick={onSearch}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Buscar"
          >
            <Search size={20} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center space-x-2 p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {profilePicture ? (
                <img 
                  src={profilePicture} 
                  alt="Perfil" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                  <User size={16} className="text-gray-600 dark:text-gray-400" />
                </div>
              )}
            </button>

            {/* User Dropdown */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    // Navigate to profile if needed
                  }}
                  className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <User size={16} />
                  <span>Meu Perfil</span>
                </button>
                
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    // Navigate to settings if needed
                  }}
                  className="w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Settings size={16} />
                  <span>Configurações</span>
                </button>

                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-4 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                >
                  <LogOut size={16} />
                  <span>Sair da Conta</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderNew;