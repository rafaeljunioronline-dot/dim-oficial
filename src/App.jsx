import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WalletProvider } from './contexts/WalletContext';
import { AppLayout } from './components/layout/AppLayout';

// PÁGINAS REAIS
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Bills from './pages/Bills';
// NOVAS PÁGINAS IMPORTADAS:
import Categories from './pages/Categories'; 
import Reports from './pages/Reports';
import Settings from './pages/Settings';

// 🔒 A CATRACA DE SEGURANÇA
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // 1. Enquanto o Supabase pensa, mostra o carregando...
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dim-black flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-dim-yellow border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 2. Se NÃO tem usuário (Ou seja, não está logado), chuta pra tela de Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Se tem usuário, libera a entrada!
  return children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      {/* O WalletProvider precisa ficar aqui dentro pra ter acesso ao Auth e Rotas */}
      <WalletProvider>
        <Routes>
          
          {/* 🔓 Rota Pública (Livre para quem não tem conta) */}
          <Route path="/login" element={<Login />} />

          {/* 🔒 Rotas Privadas (Protegidas pela Catraca) */}
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            {/* O "index" significa que o Dashboard é a página principal (a barra "/") */}
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="bills" element={<Bills />} />
            <Route path="categories" element={<Categories />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* 🚦 Se digitar URL doida, joga pro começo */}
          <Route path="*" element={<Navigate to="/" replace />} />
          
        </Routes>
      </WalletProvider>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}