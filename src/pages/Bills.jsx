import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { useWallet } from '../contexts/WalletContext';
import { DashboardFilter } from '../components/dashboard/DashboardFilter';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { startOfMonth, endOfMonth, format, isPast, isToday } from 'date-fns';
import { 
    ArrowDownCircle, 
    ArrowUpCircle, 
    Plus, 
    Calendar, 
    CheckCircle, 
    Clock, 
    AlertCircle 
} from 'lucide-react';

export default function Bills() {
  const { currentWallet } = useWallet();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false); // Estado para abrir/fechar o modal
  
  // Filtro de Data
  const [dateRange, setDateRange] = useState({ 
    start: startOfMonth(new Date()), 
    end: endOfMonth(new Date()) 
  });
  
  // Controle de Abas para Celular (Pagar ou Receber)
  const [mobileTab, setMobileTab] = useState('EXPENSE'); 

  // 1. BUSCAR CONTAS PENDENTES (is_paid = false)
  async function fetchBills() {
    if (!currentWallet) return;
    setLoading(true);

    const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', currentWallet.id)
        .eq('is_paid', false) // <--- Só traz o que NÃO foi pago
        .gte('transaction_date', dateRange.start.toISOString())
        .lte('transaction_date', dateRange.end.toISOString())
        .order('transaction_date', { ascending: true }); // Mais urgentes primeiro

    if (data) setBills(data);
    setLoading(false);
  }

  useEffect(() => { fetchBills(); }, [currentWallet, dateRange]);

  // 2. FUNÇÃO DE BAIXAR (PAGAR/RECEBER)
  async function handlePay(bill) {
    const confirmMessage = bill.type === 'EXPENSE' 
        ? `Confirmar pagamento de ${bill.description}?` 
        : `Confirmar recebimento de ${bill.description}?`;

    if (!confirm(confirmMessage)) return;

    // Atualiza no Banco para PAGO
    const { error } = await supabase
        .from('transactions')
        .update({ is_paid: true }) 
        .eq('id', bill.id);

    if (!error) {
        // Remove da tela visualmente (pois agora ela foi pro extrato)
        setBills(prev => prev.filter(b => b.id !== bill.id));
    } else {
        alert("Erro ao dar baixa na conta.");
    }
  }

  // Separa as listas
  const payables = bills.filter(b => b.type === 'EXPENSE');
  const receivables = bills.filter(b => b.type === 'INCOME');

  return (
    <div className="pb-24 md:pb-0 animate-fade-in max-w-6xl mx-auto">
      
      {/* --- CABEÇALHO --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">Contas Abertas</h2>
            <p className="text-gray-500 dark:text-dim-muted text-sm">
                Gerencie o que tem para pagar e receber em <strong className="text-gray-900 dark:text-white">{currentWallet?.name}</strong>
            </p>
        </div>

        <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-dim-yellow hover:bg-yellow-400 text-black font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-dim-yellow/20"
        >
            <Plus size={20} />
            <span className="hidden md:inline">Nova Conta</span>
            <span className="md:hidden">Adicionar</span>
        </button>
      </div>

      {/* --- FILTRO DE DATA --- */}
      <div className="mb-6">
         <DashboardFilter onFilterChange={setDateRange} />
      </div>

      {/* --- MENU DE ABAS (SÓ APARECE NO CELULAR) --- */}
      <div className="md:hidden flex bg-white dark:bg-dim-gray p-1 rounded-xl border border-gray-200 dark:border-dim-border mb-6 shadow-sm">
        <button 
            onClick={() => setMobileTab('EXPENSE')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                mobileTab === 'EXPENSE' 
                ? 'bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-500 shadow-sm' 
                : 'text-gray-400 dark:text-dim-muted'
            }`}
        >
            <ArrowDownCircle size={16} /> A Pagar ({payables.length})
        </button>
        <button 
            onClick={() => setMobileTab('INCOME')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                mobileTab === 'INCOME' 
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-500 shadow-sm' 
                : 'text-gray-400 dark:text-dim-muted'
            }`}
        >
            <ArrowUpCircle size={16} /> A Receber ({receivables.length})
        </button>
      </div>

      {/* --- GRID (DIVISÃO DA TELA) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* COLUNA ESQUERDA: A PAGAR (Vermelho) */}
        <div className={`space-y-4 ${mobileTab === 'INCOME' ? 'hidden md:block' : ''}`}>
            <div className="hidden md:flex items-center justify-between border-b border-gray-200 dark:border-dim-border pb-3 mb-2">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold">
                    <ArrowDownCircle size={20} /> 
                    <h3>Contas a Pagar</h3>
                </div>
                <span className="text-xs font-bold bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-500 px-2 py-1 rounded-md">
                    {payables.length} pendentes
                </span>
            </div>
            
            {payables.length === 0 ? (
                <EmptyState text="Tudo pago! 🙌" />
            ) : (
                payables.map(bill => (
                    <BillCard key={bill.id} bill={bill} onPay={handlePay} />
                ))
            )}
        </div>

        {/* COLUNA DIREITA: A RECEBER (Verde) */}
        <div className={`space-y-4 ${mobileTab === 'EXPENSE' ? 'hidden md:block' : ''}`}>
            <div className="hidden md:flex items-center justify-between border-b border-gray-200 dark:border-dim-border pb-3 mb-2">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                    <ArrowUpCircle size={20} /> 
                    <h3>Contas a Receber</h3>
                </div>
                <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 px-2 py-1 rounded-md">
                    {receivables.length} pendentes
                </span>
            </div>

            {receivables.length === 0 ? (
                <EmptyState text="Nada para receber." />
            ) : (
                receivables.map(bill => (
                    <BillCard key={bill.id} bill={bill} onPay={handlePay} />
                ))
            )}
        </div>

      </div>

      {/* --- MODAL DE NOVA CONTA (AQUI ESTÁ A CORREÇÃO) --- */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchBills} 
        isBill={true}  // <--- IMPORTANTE: ISSO DIZ QUE É UMA CONTA FUTURA
      />

    </div>
  );
}

// --- SUBCOMPONENTE: CARD DA CONTA ---
function BillCard({ bill, onPay }) {
    const date = new Date(bill.transaction_date);
    const isOverdue = isPast(date) && !isToday(date);
    const isExpense = bill.type === 'EXPENSE';

    return (
        <div className="group bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-4 rounded-xl flex items-center justify-between transition-all hover:shadow-md dark:hover:bg-dim-gray/80 relative overflow-hidden">
            
            {/* Barra lateral vermelha se estiver atrasado */}
            {isOverdue && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
            )}

            <div className="flex items-center gap-4">
                {/* Ícone */}
                <div className={`p-3 rounded-full flex-shrink-0 ${
                    isExpense 
                        ? 'bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-500' 
                        : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-500'
                }`}>
                    {isExpense ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                </div>

                {/* Infos */}
                <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                        {bill.description}
                    </h4>
                    
                    <div className="flex items-center gap-3 mt-1 text-xs">
                        <span className="font-medium text-gray-500 dark:text-dim-muted bg-gray-100 dark:bg-black/30 px-2 py-0.5 rounded capitalize">
                            {bill.category}
                        </span>
                        
                        {/* Indicador de Data */}
                        <span className={`flex items-center gap-1 font-bold ${
                            isOverdue ? 'text-red-500' : isToday(date) ? 'text-orange-500' : 'text-gray-400 dark:text-dim-muted'
                        }`}>
                            {isOverdue ? <AlertCircle size={12} /> : <Clock size={12} />}
                            {isOverdue ? 'Venceu dia ' : isToday(date) ? 'Vence Hoje' : 'Vence dia '}
                            {!isToday(date) && format(date, "dd/MM")}
                        </span>
                    </div>
                </div>
            </div>

            {/* Valor e Botão de Pagar */}
            <div className="flex flex-col items-end gap-2">
                <span className="font-bold text-gray-900 dark:text-white">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bill.amount)}
                </span>
                
                <button 
                    onClick={() => onPay(bill)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all
                    bg-gray-100 hover:bg-emerald-500 hover:text-white text-gray-600
                    dark:bg-black/40 dark:hover:bg-emerald-500 dark:text-dim-muted dark:hover:text-white border border-transparent"
                    title={isExpense ? "Pagar Conta" : "Receber Conta"}
                >
                    <CheckCircle size={14} />
                    {isExpense ? 'Pagar' : 'Receber'}
                </button>
            </div>
        </div>
    );
}

// --- SUBCOMPONENTE: EMPTY STATE ---
function EmptyState({ text }) {
    return (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center bg-gray-50 dark:bg-dim-gray/30 rounded-xl border-2 border-dashed border-gray-200 dark:border-dim-border">
            <div className="bg-white dark:bg-dim-black p-3 rounded-full mb-2 shadow-sm">
                <Calendar size={24} className="text-gray-400 dark:text-dim-muted" />
            </div>
            <p className="text-gray-500 dark:text-dim-muted text-sm">{text}</p>
        </div>
    );
}