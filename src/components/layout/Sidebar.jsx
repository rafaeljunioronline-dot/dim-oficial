import { LayoutDashboard, Wallet, ArrowRightLeft, PieChart, Settings, LogOut, Tag, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext'; // <--- IMPORT NOVO
import { Link, useLocation } from 'react-router-dom';
import { WalletSelector } from './WalletSelector';
import clsx from 'clsx';

export function Sidebar() {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme(); // <--- USA O TEMA
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: ArrowRightLeft, label: 'Transações', path: '/transactions' },
    { icon: Wallet, label: 'Contas', path: '/bills' },
    { icon: Tag, label: 'Categorias', path: '/categories' },
    { icon: PieChart, label: 'Relatórios', path: '/reports' },
  ];

  return (
    // MUDANÇA DE CORES AQUI:
    // bg-white (Claro) | dark:bg-dim-black (Escuro)
    // border-gray-200 (Claro) | dark:border-dim-border (Escuro)
    <aside className="hidden md:flex flex-col w-64 h-screen bg-white dark:bg-dim-black border-r border-gray-200 dark:border-dim-border p-4 fixed left-0 top-0 z-40 transition-colors duration-300">
      
      {/* 1. SELETOR DE CARTEIRA */}
      <div className="mb-6">
        <WalletSelector />
      </div>

      {/* 2. MENU */}
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
                <Link 
                    key={item.path} 
                    to={item.path}
                    className={clsx(
                        "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                        // CORES DO ITEM ATIVO E INATIVO
                        isActive 
                            ? "bg-gray-100 dark:bg-white/5 text-black dark:text-white border border-gray-200 dark:border-white/10" 
                            : "text-gray-500 dark:text-dim-muted hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5"
                    )}
                >
                    <item.icon size={20} className={isActive ? "text-blue-600 dark:text-dim-yellow" : ""} />
                    {item.label}
                </Link>
            )
        })}
      </nav>

      {/* 3. RODAPÉ */}
      <div className="pt-4 border-t border-gray-200 dark:border-dim-border space-y-1">
         
         {/* BOTÃO DE TEMA (NOVO) */}
         <button 
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-medium text-gray-500 dark:text-dim-muted hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
         >
            <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                <span>{theme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}</span>
            </div>
         </button>

         <Link 
            to="/settings" 
            className={clsx(
                "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                location.pathname === '/settings' 
                    ? "bg-gray-100 dark:bg-white/5 text-black dark:text-white" 
                    : "text-gray-500 dark:text-dim-muted hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5"
            )}
         >
            <Settings size={20} /> Configurações
         </Link>
         
         <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
            <LogOut size={20} /> Sair
         </button>
      </div>
    </aside>
  );
}