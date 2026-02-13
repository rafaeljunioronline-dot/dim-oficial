import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { supabase } from '../../services/supabase';
import { useWallet } from '../../contexts/WalletContext';
import { Tag, CheckCircle, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

export function CategoryModal({ isOpen, onClose, onSuccess }) {
  const { currentWallet } = useWallet();
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE'); // EXPENSE ou INCOME
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!name) return alert("Dê um nome para a categoria");
    setLoading(true);

    const { error } = await supabase.from('categories').insert({
        name: name,
        type: type,
        scope: currentWallet.type, // 'PERSONAL' ou 'BUSINESS' (O Pulo do Gato!)
        user_id: (await supabase.auth.getUser()).data.user.id, // Vincula ao usuário
        is_default: false // É uma categoria personalizada
    });

    setLoading(false);

    if (error) {
        alert("Erro ao criar categoria");
        console.error(error);
    } else {
        setName('');
        onSuccess();
        onClose();
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nova Categoria">
      
      <p className="text-dim-muted text-sm mb-6">
        Criando categoria para: <strong className="text-white">{currentWallet?.name}</strong>
      </p>

      {/* 1. Tipo (Despesa ou Receita) */}
      <div className="flex bg-black p-1 rounded-xl mb-6 border border-dim-border">
        <button 
            onClick={() => setType('EXPENSE')}
            className={`flex-1 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all ${type === 'EXPENSE' ? 'bg-red-500/20 text-red-500 shadow-lg' : 'text-dim-muted hover:text-white'}`}
        >
            <ArrowDownCircle size={18} /> Despesa
        </button>
        <button 
            onClick={() => setType('INCOME')}
            className={`flex-1 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all ${type === 'INCOME' ? 'bg-emerald-500/20 text-emerald-500 shadow-lg' : 'text-dim-muted hover:text-white'}`}
        >
            <ArrowUpCircle size={18} /> Receita
        </button>
      </div>

      {/* 2. Nome */}
      <div className="mb-6">
        <label className="text-xs text-dim-muted uppercase font-bold ml-1">Nome da Categoria</label>
        <div className="flex items-center gap-2 bg-black border border-dim-border rounded-xl px-4 py-3 mt-1 focus-within:border-dim-yellow transition-colors">
            <Tag size={18} className="text-dim-muted" />
            <input 
                type="text" 
                placeholder="Ex: Assinaturas, Marketing, Lazer..." 
                className="bg-transparent text-white font-medium w-full focus:outline-none"
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
            />
        </div>
      </div>

      {/* 3. Botão Salvar */}
      <button 
        onClick={handleSubmit} 
        disabled={loading}
        className="w-full bg-dim-yellow hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        {loading ? 'Salvando...' : <><CheckCircle size={20} /> Criar Categoria</>}
      </button>

    </Modal>
  );
}