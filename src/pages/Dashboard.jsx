import { useEffect, useState } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../services/supabase';
import { DashboardFilter } from '../components/dashboard/DashboardFilter';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { Modal } from '../components/ui/Modal';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { EvolutionChart } from '../components/charts/EvolutionChart';
import { CategoryChart } from '../components/charts/CategoryChart';
// --- NOVOS IMPORTS ---
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { PaySalaryModal } from '../components/dashboard/PaySalaryModal';

import { Plus, Save, Wallet } from 'lucide-react';
import { startOfMonth, endOfMonth } from 'date-fns';

export default function Dashboard() {
  const { currentWallet } = useWallet();
  const { theme } = useTheme();
  const [dateRange, setDateRange] = useState({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) });
  
  // Estados de Dados
  const [stats, setStats] = useState({ income: 0, expense: 0, balance: 0, saved: 0 });
  const [transactionsList, setTransactionsList] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  // Estados Visuais
  const [showValues, setShowValues] = useState(true); 

  // Estados dos Modais
  const [isAdjustModalOpen, setAdjustModalOpen] = useState(false);
  const [isSaveModalOpen, setSaveModalOpen] = useState(false);
  const [isTransactionModalOpen, setTransactionModalOpen] = useState(false);
  const [isSalaryModalOpen, setSalaryModalOpen] = useState(false); // <--- NOVO
  const [inputValue, setInputValue] = useState(''); 

  async function fetchDashboardData() {
      if (!currentWallet) return;
      setLoading(true);

      // Busca Transações (PAGAS)
      // Agora ordenamos DESC (Mais recentes primeiro) para a lista ficar certa
      const { data: transactions } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', currentWallet.id)
        .eq('is_paid', true)
        .gte('transaction_date', dateRange.start.toISOString())
        .lte('transaction_date', dateRange.end.toISOString())
        .order('transaction_date', { ascending: false }); // <--- MUDADO PARA FALSE (Recentes primeiro)

      const { data: walletData } = await supabase
        .from('wallets')
        .select('balance_saved')
        .eq('id', currentWallet.id)
        .single();

      if (transactions) {
        setTransactionsList(transactions);

        const income = transactions.filter(t => t.type === 'INCOME').reduce((acc, curr) => acc + Number(curr.amount), 0);
        const expense = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, curr) => acc + Number(curr.amount), 0);
        
        setStats({
            income,
            expense,
            balance: income - expense, 
            saved: walletData?.balance_saved || 0
        });
      }
      setLoading(false);
  }

  useEffect(() => { fetchDashboardData(); }, [currentWallet, dateRange]);


  // --- FUNÇÕES DE AJUSTE/GUARDAR (Mantidas iguais) ---
  async function handleConfirmAdjust() {
    if (!inputValue || isNaN(inputValue)) return alert("Digite um valor válido");
    const realValue = parseFloat(inputValue);
    const diferenca = realValue - stats.balance; 
    if (diferenca === 0) return setAdjustModalOpen(false);
    const { error } = await supabase.from('transactions').insert({
        wallet_id: currentWallet.id,
        description: 'Ajuste Manual de Saldo',
        amount: Math.abs(diferenca), 
        type: diferenca > 0 ? 'INCOME' : 'EXPENSE', 
        category: 'Ajuste',
        transaction_date: new Date(),
        is_paid: true
    });
    if (!error) { fetchDashboardData(); setAdjustModalOpen(false); setInputValue(''); }
  }

  async function handleConfirmSave() {
    if (!inputValue || isNaN(inputValue)) return alert("Digite um valor válido");
    const novoValorGuardado = parseFloat(inputValue);
    const { error } = await supabase.from('wallets').update({ balance_saved: novoValorGuardado }).eq('id', currentWallet.id);
    if (!error) { fetchDashboardData(); setSaveModalOpen(false); setInputValue(''); }
  }

  return (
    <div className="animate-fade-in pb-20 md:pb-0">
      
      {/* --- TOPO --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 transition-colors">Visão Geral</h2>
            <DashboardFilter onFilterChange={setDateRange} />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
            {/* BOTÃO DE SALÁRIO (SÓ NO MODO EMPRESA) */}
            {currentWallet?.type === 'BUSINESS' && (
                <button 
                    onClick={() => setSalaryModalOpen(true)}
                    className="flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-emerald-500/20"
                    title="Transferir para conta Pessoal"
                >
                    <Wallet size={20} />
                    <span className="md:hidden lg:inline">Pagar Salário</span>
                </button>
            )}

            {/* BOTÃO NOVA TRANSAÇÃO */}
            <button 
                onClick={() => setTransactionModalOpen(true)}
                className="flex-1 md:flex-none bg-dim-yellow hover:bg-yellow-400 text-black font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-dim-yellow/20"
            >
                <Plus size={20} />
                <span className="hidden md:inline">Nova Transação</span>
                <span className="md:hidden">Novo</span>
            </button>
        </div>
      </div>

      {/* --- CARTÕES --- */}
      <SummaryCards 
        loading={loading}
        income={stats.income} 
        expense={stats.expense} 
        balance={stats.balance} 
        savedBalance={stats.saved}
        isVisible={showValues}
        onToggleVisibility={() => setShowValues(!showValues)}
        onOpenAdjust={() => { setInputValue(''); setAdjustModalOpen(true); }}
        onOpenSave={() => { setInputValue(stats.saved); setSaveModalOpen(true); }}
      />

      {/* --- GRÁFICOS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 min-h-[350px] shadow-sm dark:shadow-none transition-colors">
             {loading ? <p className="text-gray-500 dark:text-dim-muted">Carregando gráfico...</p> : (
                <EvolutionChart transactions={transactionsList} theme={theme} />
             )}
          </div>

          <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 min-h-[350px] shadow-sm dark:shadow-none transition-colors">
             {loading ? <p className="text-gray-500 dark:text-dim-muted">Carregando gráfico...</p> : (
                <CategoryChart transactions={transactionsList} theme={theme} />
             )}
          </div>
      </div>

      {/* --- LISTA DE TRANSAÇÕES RECENTES (NOVA) --- */}
      <RecentTransactions transactions={transactionsList} />

      {/* --- MODAIS --- */}
      <Modal isOpen={isAdjustModalOpen} onClose={() => setAdjustModalOpen(false)} title="Ajustar Saldo Atual">
         {/* Conteúdo Ajuste (Mantido, para simplificar o código aqui) */}
         <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted">Valor Real</label>
         <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 mb-6">
            <span className="text-gray-500">R$</span>
            <input type="number" className="bg-transparent font-bold text-lg w-full focus:outline-none text-gray-900 dark:text-white" value={inputValue} onChange={e => setInputValue(e.target.value)} autoFocus />
         </div>
         <button onClick={handleConfirmAdjust} className="w-full bg-dim-yellow text-black font-bold py-3 rounded-xl">Confirmar</button>
      </Modal>

      <Modal isOpen={isSaveModalOpen} onClose={() => setSaveModalOpen(false)} title="Dinheiro Guardado">
         <label className="text-xs font-bold uppercase text-gray-500 dark:text-dim-muted">Total Guardado</label>
         <div className="flex items-center gap-2 bg-gray-100 dark:bg-black border border-gray-200 dark:border-dim-border rounded-xl px-4 py-3 mt-1 mb-6">
            <span className="text-gray-500">R$</span>
            <input type="number" className="bg-transparent font-bold text-lg w-full focus:outline-none text-gray-900 dark:text-white" value={inputValue} onChange={e => setInputValue(e.target.value)} autoFocus />
         </div>
         <button onClick={handleConfirmSave} className="w-full bg-blue-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2"><Save size={20}/> Salvar</button>
      </Modal>

      {/* MODAL DE SALÁRIO (NOVO) */}
      <PaySalaryModal 
        isOpen={isSalaryModalOpen} 
        onClose={() => setSalaryModalOpen(false)}
        onSuccess={fetchDashboardData}
        businessWalletId={currentWallet?.id}
      />

      <TransactionModal 
        isOpen={isTransactionModalOpen} 
        onClose={() => setTransactionModalOpen(false)} 
        onSuccess={fetchDashboardData} 
      />

    </div>
  );
}