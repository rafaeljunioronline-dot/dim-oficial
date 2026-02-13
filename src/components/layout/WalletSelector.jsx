import { useState } from 'react';
import { useWallet } from '../../contexts/WalletContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../services/supabase';
import { Building2, User, ChevronDown, Check, Plus } from 'lucide-react';
import { Modal } from '../ui/Modal'; // Reaproveitando seu componente de Modal

export function WalletSelector({ isMobile = false }) {
  const { wallets, currentWallet, switchWallet } = useWallet();
  const { user } = useAuth();
  
  // Estados para o Menu e o Modal
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!currentWallet) return null;

  const isBusiness = currentWallet.type === 'BUSINESS';

  // Cores dinâmicas (Azul para Empresa, Amarelo para Pessoal)
  const themeColor = isBusiness 
    ? 'text-blue-400 border-blue-500/50 bg-blue-500/10' 
    : 'text-dim-yellow border-dim-yellow/50 bg-dim-yellow/10';
  
  const iconColor = isBusiness ? 'text-blue-400' : 'text-dim-yellow';

  // --- FUNÇÃO: CRIAR NOVA EMPRESA ---
  async function handleCreateCompany() {
    if (!newCompanyName.trim()) return alert("Digite um nome para a empresa.");
    setLoading(true);

    const { error } = await supabase.from('wallets').insert({
        user_id: user.id,
        name: newCompanyName,
        type: 'BUSINESS', // Sempre cria como PJ
        balance_saved: 0
    });

    setLoading(false);

    if (error) {
        alert("Erro ao criar empresa.");
        console.error(error);
    } else {
        alert("Empresa criada com sucesso!");
        setNewCompanyName('');
        setModalOpen(false);
        setIsOpen(false);
        // Recarrega a página para atualizar o Contexto de Carteiras
        // (Numa versão futura, podemos adicionar uma função refreshWallets() no Context)
        window.location.reload();
    }
  }

  return (
    <div className="relative">
      
      {/* 1. BOTÃO PRINCIPAL (O que aparece fechado) */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all hover:brightness-110 ${themeColor}`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
            <div className={`p-2 rounded-lg bg-black/40 ${iconColor}`}>
                {isBusiness ? <Building2 size={20} /> : <User size={20} />}
            </div>
            <div className="flex flex-col items-start text-left overflow-hidden">
                <span className="text-[10px] uppercase font-bold opacity-70 tracking-wider">
                    {isBusiness ? 'Modo Empresa' : 'Modo Pessoal'}
                </span>
                <span className="text-sm font-bold truncate text-white w-32">
                    {currentWallet.name}
                </span>
            </div>
        </div>
        <ChevronDown size={18} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* 2. MENU DROPDOWN (Lista as carteiras) */}
      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-2 bg-dim-gray border border-dim-border rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
            <div className="max-h-60 overflow-y-auto">
                {wallets.map(wallet => (
                    <button
                        key={wallet.id}
                        onClick={() => {
                            switchWallet(wallet.id);
                            setIsOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors border-b border-dim-border last:border-0"
                    >
                        <div className="flex items-center gap-3">
                            {wallet.type === 'BUSINESS' ? 
                                <Building2 size={16} className="text-blue-400" /> : 
                                <User size={16} className="text-dim-yellow" />
                            }
                            <span className={`text-sm ${currentWallet.id === wallet.id ? 'font-bold text-white' : 'text-dim-muted'}`}>
                                {wallet.name}
                            </span>
                        </div>
                        {currentWallet.id === wallet.id && <Check size={16} className="text-emerald-500" />}
                    </button>
                ))}
            </div>
            
            {/* 3. BOTÃO DE CRIAR NOVA EMPRESA (Substituiu o "Gerenciar") */}
            <button 
                onClick={() => setModalOpen(true)}
                className="w-full p-3 bg-black/40 hover:bg-blue-500/10 text-center flex items-center justify-center gap-2 transition-colors border-t border-dim-border group"
            >
                <div className="bg-blue-500/20 p-1 rounded group-hover:bg-blue-500 group-hover:text-white transition-colors text-blue-400">
                    <Plus size={14} />
                </div>
                <span className="text-xs text-dim-muted group-hover:text-white uppercase font-bold transition-colors">
                    Criar Nova Empresa
                </span>
            </button>
        </div>
      )}

      {/* Máscara invisível para fechar ao clicar fora */}
      {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>}

      {/* 4. MODAL DE CRIAÇÃO */}
      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Nova Empresa">
         <p className="text-dim-muted text-sm mb-4">
            Crie um ambiente separado para gerenciar as finanças do seu novo negócio.
         </p>
         
         <label className="text-xs text-white uppercase font-bold">Nome da Empresa</label>
         <div className="flex items-center gap-2 bg-black border border-dim-border rounded-xl px-4 py-3 mt-1 mb-6 focus-within:border-blue-500 transition-colors">
            <Building2 size={18} className="text-dim-muted" />
            <input 
                type="text" 
                className="bg-transparent text-white font-bold text-lg w-full focus:outline-none"
                placeholder="Ex: Minha Loja 2"
                value={newCompanyName}
                onChange={e => setNewCompanyName(e.target.value)}
                autoFocus
            />
         </div>
         
         <button 
            onClick={handleCreateCompany} 
            disabled={loading}
            className="w-full bg-blue-500 text-white font-bold py-3 rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
         >
            {loading ? 'Criando...' : 'Criar Empresa'}
         </button>
      </Modal>

    </div>
  );
}