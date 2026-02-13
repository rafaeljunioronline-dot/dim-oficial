import { Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function BillItem({ bill, onPay }) {
  const isExpense = bill.type === 'EXPENSE';
  const formattedDate = format(new Date(bill.transaction_date), "dd/MMM", { locale: ptBR });
  const formattedAmount = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(bill.amount);

  return (
    <div className={`group flex items-center justify-between p-4 rounded-xl mb-3 border transition-all ${
        isExpense 
        ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/50' 
        : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/50'
    }`}>
      
      {/* Informações */}
      <div className="flex flex-col gap-1">
        <h4 className="font-bold text-white text-sm">{bill.description}</h4>
        <div className="flex items-center gap-2 text-xs text-dim-muted">
             <div className="flex items-center gap-1">
                <Calendar size={12} /> {formattedDate}
             </div>
             <span className="bg-dim-black px-2 py-0.5 rounded-full border border-dim-border uppercase text-[10px]">
                {bill.category}
             </span>
        </div>
        <span className={`font-bold text-lg mt-1 ${isExpense ? 'text-red-400' : 'text-emerald-400'}`}>
          {formattedAmount}
        </span>
      </div>

      {/* Botão de Pagar/Receber */}
      <button 
        onClick={() => onPay(bill)}
        className={`p-3 rounded-full border transition-all active:scale-95 flex items-center justify-center ${
            isExpense
            ? 'border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white'
            : 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-500 hover:text-white'
        }`}
        title={isExpense ? "Pagar Conta" : "Receber Conta"}
      >
        <CheckCircle size={24} />
      </button>

    </div>
  );
}