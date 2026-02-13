import { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useWallet } from '../contexts/WalletContext';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { Plus, Search } from 'lucide-react';

export default function Transactions() {
  const { currentWallet } = useWallet();
  const [transactions, setTransactions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function fetchTransactions() {
    if (!currentWallet) return;
    setLoading(true);
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('wallet_id', currentWallet.id)
      .order('transaction_date', { ascending: false });
    if (data) setTransactions(data);
    setLoading(false);
  }

  useEffect(() => { fetchTransactions(); }, [currentWallet]);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Minhas Transações</h1>
          <p className="text-gray-500 text-sm">Gerencie seus ganhos e gastos</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto bg-dim-yellow text-black px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-dim-yellow/10"
        >
          <Plus size={20} /> Add Transação
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-10 text-gray-500">Carregando...</div>
        ) : transactions.map(t => (
          <TransactionItem 
            key={t.id} 
            transaction={t} 
            onDelete={fetchTransactions} // Recarrega após deletar
          />
        ))}
      </div>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchTransactions} 
      />
    </div>
  );
}