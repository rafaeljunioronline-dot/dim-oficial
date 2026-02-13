import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { useWallet } from '../contexts/WalletContext';
import { useTheme } from '../contexts/ThemeContext'; // Importando o tema
import { DashboardFilter } from '../components/dashboard/DashboardFilter';
import { EvolutionChart } from '../components/charts/EvolutionChart';
import { CategoryChart } from '../components/charts/CategoryChart';
import { startOfMonth, endOfMonth } from 'date-fns';
import { TrendingUp, TrendingDown, Wallet, PieChart } from 'lucide-react';

export default function Reports() {
  const { currentWallet } = useWallet();
  const { theme } = useTheme(); // <--- Pegando o tema atual
  const [dateRange, setDateRange] = useState({ start: startOfMonth(new Date()), end: endOfMonth(new Date()) });
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ income: 0, expense: 0, result: 0 });

  // Busca Dados
  useEffect(() => {
    async function fetchData() {
      if (!currentWallet) return;
      setLoading(true);

      const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', currentWallet.id)
        .eq('is_paid', true) // Só o que foi concretizado
        .gte('transaction_date', dateRange.start.toISOString())
        .lte('transaction_date', dateRange.end.toISOString())
        .order('transaction_date', { ascending: true });

      if (data) {
        setTransactions(data);

        // Calcula totais do período selecionado
        const income = data.filter(t => t.type === 'INCOME').reduce((acc, curr) => acc + Number(curr.amount), 0);
        const expense = data.filter(t => t.type === 'EXPENSE').reduce((acc, curr) => acc + Number(curr.amount), 0);
        
        setTotals({ income, expense, result: income - expense });
      }
      setLoading(false);
    }
    fetchData();
  }, [currentWallet, dateRange]);

  const formatMoney = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="pb-24 md:pb-0 animate-fade-in max-w-6xl mx-auto">
      
      {/* 1. Cabeçalho e Filtro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">Relatórios</h2>
            <p className="text-gray-500 dark:text-dim-muted text-sm">
                Análise detalhada de <strong className="text-gray-900 dark:text-white">{currentWallet?.name}</strong>
            </p>
        </div>
        <div className="w-full md:w-auto">
            <DashboardFilter onFilterChange={setDateRange} />
        </div>
      </div>

      {/* 2. Mini Cards de Resultado do Período */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        
        {/* Card Entradas */}
        <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-5 rounded-xl shadow-sm dark:shadow-none transition-colors flex items-center gap-4">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-500/10 rounded-full text-emerald-600 dark:text-emerald-500">
                <TrendingUp size={24} />
            </div>
            <div>
                <p className="text-xs font-bold text-gray-500 dark:text-dim-muted uppercase tracking-wider">Entradas</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(totals.income)}</p>
            </div>
        </div>

        {/* Card Saídas */}
        <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-5 rounded-xl shadow-sm dark:shadow-none transition-colors flex items-center gap-4">
            <div className="p-3 bg-red-100 dark:bg-red-500/10 rounded-full text-red-600 dark:text-red-500">
                <TrendingDown size={24} />
            </div>
            <div>
                <p className="text-xs font-bold text-gray-500 dark:text-dim-muted uppercase tracking-wider">Saídas</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatMoney(totals.expense)}</p>
            </div>
        </div>

        {/* Card Resultado */}
        <div className={`bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-5 rounded-xl shadow-sm dark:shadow-none transition-colors flex items-center gap-4 relative overflow-hidden`}>
            {/* Barra lateral indicadora */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${totals.result >= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
            
            <div className={`p-3 rounded-full ${totals.result >= 0 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500' : 'bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-500'}`}>
                <Wallet size={24} />
            </div>
            <div>
                <p className="text-xs font-bold text-gray-500 dark:text-dim-muted uppercase tracking-wider">Resultado</p>
                <p className={`text-xl font-bold ${totals.result >= 0 ? 'text-gray-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
                    {formatMoney(totals.result)}
                </p>
            </div>
        </div>
      </div>

      {/* 3. Gráfico de Evolução (Grande) */}
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 mb-8 shadow-sm dark:shadow-none transition-colors min-h-[400px]">
         <div className="flex items-center gap-2 mb-6">
            <PieChart size={20} className="text-gray-400 dark:text-dim-muted" />
            <h3 className="font-bold text-gray-900 dark:text-white">Evolução do Período</h3>
         </div>
         
         {loading ? (
            <div className="h-[300px] flex items-center justify-center text-gray-400 dark:text-dim-muted animate-pulse">Carregando gráfico...</div>
         ) : (
            <EvolutionChart transactions={transactions} theme={theme} />
         )}
      </div>

      {/* 4. Gráficos de Pizza (Lado a Lado) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Pizza de Entradas */}
          <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors min-h-[350px]">
             {loading ? <p className="text-gray-400 dark:text-dim-muted text-center py-20">Carregando...</p> : (
                <CategoryChart transactions={transactions} type="INCOME" theme={theme} />
             )}
          </div>

          {/* Pizza de Saídas */}
          <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors min-h-[350px]">
             {loading ? <p className="text-gray-400 dark:text-dim-muted text-center py-20">Carregando...</p> : (
                <CategoryChart transactions={transactions} type="EXPENSE" theme={theme} />
             )}
          </div>
      </div>

    </div>
  );
}