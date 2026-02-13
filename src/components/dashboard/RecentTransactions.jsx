import { ArrowUpCircle, ArrowDownCircle, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function RecentTransactions({ transactions }) {
  // Pega apenas as últimas 5 transações
  const recent = transactions.slice(0, 5);

  if (recent.length === 0) {
    return (
      <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-8 text-center mt-6 transition-colors">
        <div className="w-12 h-12 bg-gray-100 dark:bg-black/20 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400 dark:text-dim-muted">
            <DollarSign size={24} />
        </div>
        <p className="text-gray-500 dark:text-dim-muted font-medium">Nenhuma transação recente.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border rounded-2xl p-6 mt-6 transition-colors">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <Calendar size={18} className="text-gray-400" />
        Últimas Movimentações
      </h3>

      <div className="space-y-3">
        {recent.map((t) => (
          <div key={t.id} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl transition-colors group">
            
            <div className="flex items-center gap-4">
              {/* Ícone */}
              <div className={`p-2 rounded-full ${
                t.type === 'INCOME' 
                  ? 'bg-emerald-500/10 text-emerald-500' 
                  : 'bg-red-500/10 text-red-500'
              }`}>
                {t.type === 'INCOME' ? <ArrowUpCircle size={20} /> : <ArrowDownCircle size={20} />}
              </div>

              {/* Descrição e Data */}
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{t.description}</p>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-dim-muted">
                    <span className="capitalize">{t.category}</span>
                    <span>•</span>
                    <span>{format(new Date(t.transaction_date), "dd 'de' MMM", { locale: ptBR })}</span>
                </div>
              </div>
            </div>

            {/* Valor */}
            <span className={`font-bold text-sm ${
                t.type === 'INCOME' ? 'text-emerald-500' : 'text-red-500'
            }`}>
                {t.type === 'INCOME' ? '+' : '-'} 
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(t.amount)}
            </span>

          </div>
        ))}
      </div>
    </div>
  );
}