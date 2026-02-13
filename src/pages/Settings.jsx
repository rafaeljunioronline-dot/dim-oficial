import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext'; // Precisamos saber qual carteira está ativa
import { supabase } from '../services/supabase';
import { User, Smartphone, CreditCard, Shield, LogOut, Save, Users, HelpCircle, Building2, Wallet, Lock, Hammer } from 'lucide-react';

export default function Settings() {
  const { user, logout } = useAuth();
  const { currentWallet } = useWallet(); // <--- O contexto atual define a tela
  
  // Estados de Edição
  const [userName, setUserName] = useState(user?.name || '');
  const [walletName, setWalletName] = useState('');
  
  // Estado Visual
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Atualiza os inputs quando a carteira ou usuário mudam
  useEffect(() => {
    if (user) setUserName(user.name);
    if (currentWallet) setWalletName(currentWallet.name);
  }, [user, currentWallet]);

  if (!currentWallet) return null;

  const isBusiness = currentWallet.type === 'BUSINESS';
  const themeColor = isBusiness ? 'text-blue-500' : 'text-emerald-500';
  const bgColor = isBusiness ? 'bg-blue-500' : 'bg-emerald-500';

  // --- 1. ATUALIZAR NOME DA CARTEIRA/EMPRESA ---
  async function handleUpdateWallet() {
    if (!walletName.trim()) return;
    setLoading(true);

    const { error } = await supabase
        .from('wallets')
        .update({ name: walletName })
        .eq('id', currentWallet.id);

    setLoading(false);

    if (error) {
        setMessage({ type: 'error', text: 'Erro ao atualizar carteira.' });
    } else {
        setMessage({ type: 'success', text: isBusiness ? 'Nome da empresa atualizado!' : 'Nome da carteira atualizado!' });
        // Pequeno delay para recarregar e mostrar o nome novo no menu
        setTimeout(() => window.location.reload(), 1000);
    }
  }

  // --- 2. ATUALIZAR PERFIL DO USUÁRIO ---
  async function handleUpdateProfile() {
    setLoading(true);
    const { error } = await supabase.from('users').update({ name: userName }).eq('id', user.id);
    setLoading(false);
    
    if (error) setMessage({ type: 'error', text: 'Erro ao atualizar perfil.' });
    else setMessage({ type: 'success', text: 'Seu perfil foi atualizado!' });
  }

  return (
    <div className="animate-fade-in pb-24 md:pb-0 max-w-3xl mx-auto">
      
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <SettingsIcon isBusiness={isBusiness} />
            Configurações {isBusiness ? 'da Empresa' : 'Pessoais'}
        </h2>
        <p className="text-gray-500 dark:text-dim-muted text-sm">
            Gerenciando: <strong className={themeColor}>{currentWallet.name}</strong>
        </p>
      </div>

      {/* --- MENSAGEM DE SUCESSO/ERRO --- */}
      {message && (
        <div className={`p-4 mb-6 rounded-xl text-sm font-bold text-center ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
            {message.text}
        </div>
      )}

      {/* --------------------------------------------------------- */}
      {/* BLOCO 1: DADOS DA CARTEIRA ATUAL (PESSOAL OU EMPRESA)     */}
      {/* --------------------------------------------------------- */}
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 mb-6 transition-colors shadow-sm dark:shadow-none">
        <div className={`flex items-center gap-2 mb-4 ${themeColor}`}>
            {isBusiness ? <Building2 size={20} /> : <Wallet size={20} />}
            <h3 className="font-bold uppercase text-sm">
                {isBusiness ? 'Dados da Empresa' : 'Minha Carteira'}
            </h3>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
            <div>
                <label className="text-xs text-gray-500 dark:text-dim-muted font-bold uppercase ml-1">
                    {isBusiness ? 'Nome Fantasia / Empresa' : 'Apelido da Carteira'}
                </label>
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-blue-500 transition-colors">
                    <input 
                        type="text" 
                        value={walletName}
                        onChange={e => setWalletName(e.target.value)}
                        className="bg-transparent text-gray-900 dark:text-white w-full focus:outline-none font-bold"
                    />
                    <button onClick={handleUpdateWallet} disabled={loading} className="text-gray-400 hover:text-blue-500 transition-colors">
                        <Save size={20} />
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* --------------------------------------------------------- */}
      {/* BLOCO 2: COMPARTILHAMENTO (EM CONSTRUÇÃO)                 */}
      {/* --------------------------------------------------------- */}
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 mb-6 relative overflow-hidden opacity-80">
        
        {/* FAIXA DE "EM BREVE" */}
        <div className="absolute top-0 right-0 bg-gray-100 dark:bg-black/50 px-3 py-1 rounded-bl-xl border-b border-l border-gray-200 dark:border-dim-border flex items-center gap-2">
            <Hammer size={12} className="text-orange-500" />
            <span className="text-[10px] font-bold text-orange-500 uppercase">Em Construção</span>
        </div>

        <div className="flex items-center gap-2 mb-4 text-gray-400 dark:text-dim-muted">
            <Users size={20} />
            <h3 className="font-bold uppercase text-sm">
                {isBusiness ? 'Sócios & Acesso' : 'Família & Conjuge'}
            </h3>
        </div>

        <p className="text-gray-400 dark:text-dim-muted text-sm mb-4">
            {isBusiness 
                ? 'Adicione seu sócio para que ele possa ver e gerenciar APENAS esta empresa.' 
                : 'Adicione marido/esposa para compartilharem a visão desta carteira pessoal.'}
        </p>

        {/* INPUTS DESABILITADOS */}
        <div className="flex gap-2 opacity-50 cursor-not-allowed">
            <input 
                type="text" 
                placeholder="DDD + Celular do convidado"
                disabled
                className="flex-1 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 text-gray-500 cursor-not-allowed"
            />
            <button disabled className="bg-gray-300 dark:bg-white/10 text-gray-500 font-bold px-6 rounded-xl cursor-not-allowed">
                Convidar
            </button>
        </div>
      </div>

      {/* --------------------------------------------------------- */}
      {/* BLOCO 3: MEU PERFIL (GLOBAL)                              */}
      {/* --------------------------------------------------------- */}
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
            <User size={20} />
            <h3 className="font-bold uppercase text-sm">Meus Dados de Login</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="text-xs text-gray-500 dark:text-dim-muted font-bold uppercase ml-1">Meu Nome</label>
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-gray-400 transition-colors">
                    <input 
                        type="text" 
                        value={userName}
                        onChange={e => setUserName(e.target.value)}
                        className="bg-transparent text-gray-900 dark:text-white w-full focus:outline-none font-medium"
                    />
                    <button onClick={handleUpdateProfile} className="text-gray-400 hover:text-white transition-colors">
                        <Save size={18} />
                    </button>
                </div>
            </div>

            <div>
                <label className="text-xs text-gray-500 dark:text-dim-muted font-bold uppercase ml-1">Celular (Login)</label>
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-black/50 border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 cursor-not-allowed opacity-70">
                    <Smartphone size={18} className="text-gray-400" />
                    <input type="text" value={user?.phone} disabled className="bg-transparent text-gray-500 w-full focus:outline-none font-medium"/>
                    <Shield size={16} className="text-emerald-500" title="Verificado" />
                </div>
            </div>
        </div>
      </div>

      {/* --------------------------------------------------------- */}
      {/* BLOCO 4: PLANO & RODAPÉ                                   */}
      {/* --------------------------------------------------------- */}
      <div className="bg-gradient-to-r from-yellow-50 to-white dark:from-dim-yellow/10 dark:to-dim-black border border-yellow-200 dark:border-dim-yellow/30 rounded-2xl p-6 mb-6 relative overflow-hidden">
        <div className="absolute -right-4 -top-4 bg-dim-yellow text-black text-xs font-bold px-4 py-6 rotate-45 z-10 shadow-sm">
            {user?.plan === 'TRIAL' ? 'TESTE' : 'PRO'}
        </div>
        <div className="flex items-center gap-2 mb-2 text-dim-yellow drop-shadow-sm">
            <CreditCard size={20} className="text-yellow-600 dark:text-dim-yellow" />
            <h3 className="font-bold uppercase text-sm text-yellow-700 dark:text-dim-yellow">Plano Atual</h3>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">DIM {user?.plan === 'TRIAL' ? 'Trial' : 'Premium'}</h2>
        <p className="text-gray-600 dark:text-dim-muted text-sm max-w-sm mb-4">
            {user?.plan === 'TRIAL' 
                ? 'Você está usando o período de testes. Aproveite todas as funcionalidades.' 
                : 'Sua assinatura está ativa. Obrigado por ser PRO!'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
          <button className="flex items-center justify-center gap-2 bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border hover:bg-gray-50 dark:hover:bg-white/5 p-4 rounded-xl text-gray-900 dark:text-white font-bold transition-colors">
              <HelpCircle size={20} /> Suporte
          </button>
          <button onClick={logout} className="flex items-center justify-center gap-2 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 hover:bg-red-100 dark:hover:bg-red-500 hover:text-red-600 dark:hover:text-white p-4 rounded-xl text-red-500 font-bold transition-colors">
              <LogOut size={20} /> Sair do App
          </button>
      </div>

    </div>
  );
}

// Componente auxiliar para ícone do título
function SettingsIcon({ isBusiness }) {
    if (isBusiness) return <Building2 className="text-blue-500" size={28} />;
    return <User className="text-emerald-500" size={28} />;
}