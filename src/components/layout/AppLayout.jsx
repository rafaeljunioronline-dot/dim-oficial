import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileMenu } from './MobileMenu';
import { WalletSelector } from './WalletSelector';
import { OnboardingSetup } from '../onboarding/OnboardingSetup'; // <--- IMPORT NOVO

export function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dim-black text-gray-900 dark:text-white font-sans selection:bg-blue-200 dark:selection:bg-dim-yellow selection:text-black transition-colors duration-300">
      
      <Sidebar />

      <main className="md:ml-64 min-h-screen pb-24 md:pb-0">
        <div className="md:hidden p-4 pb-0">
            <WalletSelector isMobile={true} />
        </div>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>

      <MobileMenu />

      {/* POPUP DE BOAS-VINDAS (Só aparece se necessário) */}
      <OnboardingSetup /> 
      
    </div>
  );
}