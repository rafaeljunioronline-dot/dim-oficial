import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useWallet } from '../contexts/WalletContext';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { Plus, Search, Trash2 } from 'lucide-react';

export default function Transactions() {
  const { currentWallet } = useWallet();
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. BUSCAR TRANSAÇÕES (Apenas as pagas/recebidas)
  async function fetchTransactions() {
    if (!currentWallet) return;
    setLoading(true);
    
    // O segredo está no filtro 'is_paid', true para não misturar com as contas abertas
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('wallet_id', currentWallet.id)
      .eq('is_paid', true) 
      .order('transaction_date', { ascending: false });
    
    if (data) setTransactions(data);
    if (error) console.error("Erro ao buscar:", error.message);
    setLoading(false);
  }

  // 2. FUNÇÃO DE DELETAR REFORÇADA
  async function handleDeleteTransaction(id) {
    if (!window.confirm("Deseja realmente excluir esta transação? Esta ação não pode ser desfeita.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Filtra o estado local para sumir da tela na hora
      setTransactions(prev => prev.filter(t => t.id !== id));
      
    } catch (error) {
      console.error("Erro ao deletar:", error.message);
      alert("Erro ao excluir transação. Tente novamente.");
    }
  }

  useEffect(() => { 
    fetchTransactions(); 
  }, [currentWallet]);

  return (
    <div className="p-4 md:p-8 animate-fade-in max-w-6xl mx-auto">
      {/* CABEÇALHO */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Minhas Transações</h1>
          <p className="text-gray-500 text-sm">
            Exibindo o extrato real de <span className="text-dim-yellow font-bold">{currentWallet?.name}</span>
          </p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto bg-dim-yellow hover:bg-yellow-400 text-black px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
        >
          <Plus size={20} /> Novo Lançamento
        </button>
      </div>

      {/* LISTAGEM */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <div className="w-8 h-8 border-4 border-dim-yellow border-t-transparent rounded-full animate-spin mb-4"></div>
            Carregando extrato...
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <p className="text-gray-500">Nenhum movimento confirmado nesta carteira.</p>
          </div>
        ) : (
          transactions.map(t => (
            <TransactionItem 
              key={t.id} 
              transaction={t} 
              onDelete={() => handleDeleteTransaction(t.id)} 
            />
          ))
        )}
      </div>

      {/* MODAL DE LANÇAMENTO */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchTransactions} 
      />
    </div>
  );
}