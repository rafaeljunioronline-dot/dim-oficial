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
    AlertCircle,
    Trash2 
} from 'lucide-react';

export default function Bills() {
  const { currentWallet } = useWallet();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [dateRange, setDateRange] = useState({ 
    start: startOfMonth(new Date()), 
    end: endOfMonth(new Date()) 
  });
  
  const [mobileTab, setMobileTab] = useState('EXPENSE'); 

  async function fetchBills() {
    if (!currentWallet) return;
    setLoading(true);
    const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('wallet_id', currentWallet.id)
        .eq('is_paid', false)
        .gte('transaction_date', dateRange.start.toISOString())
        .lte('transaction_date', dateRange.end.toISOString())
        .order('transaction_date', { ascending: true });

    if (data) setBills(data);
    setLoading(false);
  }

  useEffect(() => { fetchBills(); }, [currentWallet, dateRange]);

  // --- FUNÇÃO DE BAIXAR (PAGAR/RECEBER) ---
  async function handlePay(bill) {
    const confirmMessage = bill.type === 'EXPENSE' 
        ? `Confirmar pagamento de ${bill.description}?` 
        : `Confirmar recebimento de ${bill.description}?`;

    if (!confirm(confirmMessage)) return;

    const { error } = await supabase
        .from('transactions')
        .update({ is_paid: true }) 
        .eq('id', bill.id);

    if (!error) {
        setBills(prev => prev.filter(b => b.id !== bill.id));
    } else {
        alert("Erro ao dar baixa na conta.");
    }
  }

  // --- FUNÇÃO DE DELETAR CONTA (NOVO) ---
  async function handleDelete(id) {
    if (!confirm("Deseja realmente excluir esta conta permanentemente?")) return;

    const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

    if (!error) {
        setBills(prev => prev.filter(b => b.id !== id));
    } else {
        alert("Erro ao excluir a conta.");
    }
  }

  const payables = bills.filter(b => b.type === 'EXPENSE');
  const receivables = bills.filter(b => b.type === 'INCOME');

  return (
    <div className="pb-24 md:pb-0 animate-fade-in max-w-6xl mx-auto p-4 md:p-0">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Contas Abertas</h2>
            <p className="text-gray-500 dark:text-dim-muted text-sm">
                Gerencie ganhos e gastos pendentes em <strong className="text-gray-900 dark:text-white">{currentWallet?.name}</strong>
            </p>
        </div>

        <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-dim-yellow hover:bg-yellow-400 text-black font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg"
        >
            <Plus size={20} />
            <span>Nova Conta</span>
        </button>
      </div>

      <div className="mb-6">
         <DashboardFilter onFilterChange={setDateRange} />
      </div>

      {/* MOBILE TABS */}
      <div className="md:hidden flex bg-white dark:bg-dim-gray p-1 rounded-xl border border-gray-200 dark:border-dim-border mb-6">
        <button onClick={() => setMobileTab('EXPENSE')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 ${mobileTab === 'EXPENSE' ? 'bg-red-50 text-red-600 dark:bg-red-500/20 dark:text-red-500' : 'text-gray-400'}`}>
            <ArrowDownCircle size={16} /> A Pagar ({payables.length})
        </button>
        <button onClick={() => setMobileTab('INCOME')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg flex items-center justify-center gap-2 ${mobileTab === 'INCOME' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-500' : 'text-gray-400'}`}>
            <ArrowUpCircle size={16} /> A Receber ({receivables.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* COLUNA A PAGAR */}
        <div className={`space-y-4 ${mobileTab === 'INCOME' ? 'hidden md:block' : ''}`}>
            <h3 className="hidden md:flex items-center gap-2 text-red-400 font-bold mb-4">
                <ArrowDownCircle size={20} /> Contas a Pagar
            </h3>
            {payables.length === 0 ? <EmptyState text="Tudo em dia! 🙌" /> : payables.map(bill => (
                <BillCard key={bill.id} bill={bill} onPay={handlePay} onDelete={handleDelete} />
            ))}
        </div>

        {/* COLUNA A RECEBER */}
        <div className={`space-y-4 ${mobileTab === 'EXPENSE' ? 'hidden md:block' : ''}`}>
            <h3 className="hidden md:flex items-center gap-2 text-emerald-400 font-bold mb-4">
                <ArrowUpCircle size={20} /> Contas a Receber
            </h3>
            {receivables.length === 0 ? <EmptyState text="Nada pendente." /> : receivables.map(bill => (
                <BillCard key={bill.id} bill={bill} onPay={handlePay} onDelete={handleDelete} />
            ))}
        </div>
      </div>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchBills} 
        isBill={true} 
      />
    </div>
  );
}

function BillCard({ bill, onPay, onDelete }) {
    const date = new Date(bill.transaction_date);
    const isOverdue = isPast(date) && !isToday(date);
    const isExpense = bill.type === 'EXPENSE';

    return (
        <div className="group bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-4 rounded-xl flex items-center justify-between transition-all relative overflow-hidden">
            {isOverdue && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>}

            <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-full ${isExpense ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                    {isExpense ? <ArrowDownCircle size={18} /> : <ArrowUpCircle size={18} />}
                </div>

                <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{bill.description}</h4>
                    <span className={`text-[10px] font-bold ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                        {format(date, "dd/MM")} {isOverdue ? '(Atrasado)' : ''}
                    </span>
                </div>
            </div>

            <div className="flex flex-col items-end gap-2">
                <span className="font-bold text-sm text-white">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bill.amount)}
                </span>
                
                <div className="flex items-center gap-2">
                    {/* BOTÃO EXCLUIR */}
                    <button 
                        onClick={() => onDelete(bill.id)}
                        className="p-1.5 text-gray-500 hover:text-red-500 transition-colors"
                        title="Excluir conta"
                    >
                        <Trash2 size={16} />
                    </button>

                    {/* BOTÃO PAGAR/RECEBER */}
                    <button 
                        onClick={() => onPay(bill)}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-bold bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all"
                    >
                        <CheckCircle size={12} /> {isExpense ? 'Pagar' : 'Receber'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function EmptyState({ text }) {
    return (
        <div className="flex flex-col items-center justify-center py-8 bg-gray-50 dark:bg-dim-gray/20 rounded-xl border border-dashed border-gray-200 dark:border-dim-border">
            <p className="text-gray-500 dark:text-dim-muted text-xs font-medium">{text}</p>
        </div>
    );
}