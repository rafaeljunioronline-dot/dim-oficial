import { ArrowUpCircle, ArrowDownCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function TransactionItem({ transaction, onDelete }) {
  const isIncome = transaction.type === 'INCOME';
  
  const formattedDate = format(new Date(transaction.transaction_date), "dd 'de' MMM", { locale: ptBR });
  const formattedAmount = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(transaction.amount);

  return (
    <div className="group flex items-center justify-between p-4 bg-dim-gray border border-dim-border rounded-xl mb-3 hover:border-dim-yellow/30 transition-all">
      
      {/* 1. Ícone e Descrição */}
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-full ${isIncome ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
          {isIncome ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
        </div>
        <div>
          <h4 className="font-bold text-white text-sm md:text-base">{transaction.description}</h4>
          <div className="flex items-center gap-2 text-xs text-dim-muted">
             <span className="bg-dim-black px-2 py-0.5 rounded-full border border-dim-border uppercase tracking-wider text-[10px]">
                {transaction.category}
             </span>
             <span>• {formattedDate}</span>
          </div>
        </div>
      </div>

      {/* 2. Valor e Ações */}
      <div className="flex items-center gap-4">
        <span className={`font-bold text-sm md:text-lg ${isIncome ? 'text-emerald-400' : 'text-red-400'}`}>
          {isIncome ? '+' : '-'} {formattedAmount}
        </span>
        
        {/* Botão de Excluir (Só aparece quando passa o mouse no PC ou sempre visível se quiser) */}
        <button 
            onClick={() => onDelete(transaction.id)}
            className="p-2 text-dim-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
            title="Excluir"
        >
            <Trash2 size={18} />
        </button>
      </div>

    </div>
  );
}