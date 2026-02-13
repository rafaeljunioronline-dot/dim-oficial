import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  Wallet, 
  Tags, 
  BarChart3, 
  Settings 
} from 'lucide-react';

export function MobileMenu() {
  const menuItems = [
    { to: "/", icon: <LayoutDashboard size={22} />, label: "Início" },
    { to: "/transactions", icon: <ArrowLeftRight size={22} />, label: "Extrato" },
    { to: "/bills", icon: <Wallet size={22} />, label: "Contas" },
    { to: "/categories", icon: <Tags size={22} />, label: "Categorias" },
    { to: "/reports", icon: <BarChart3 size={22} />, label: "Relatórios" },
    { to: "/settings", icon: <Settings size={22} />, label: "Menu" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#121212] border-t border-white/5 z-[100] pb-safe">
      {/* O segredo da centralização está nestas classes abaixo */}
      <div className="flex items-center justify-between h-16 px-2 max-w-md mx-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex flex-col items-center justify-center flex-1 gap-1 min-w-0 transition-all
              ${isActive 
                ? 'text-[#FACC15] scale-110' 
                : 'text-gray-500 hover:text-gray-300'}
            `}
          >
            {item.icon}
            <span className="text-[9px] font-bold uppercase tracking-tighter truncate w-full text-center">
              {item.label}
            </span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}