import { Eye, EyeOff, TrendingUp, TrendingDown, Lock, PenLine } from 'lucide-react';

export function SummaryCards({ 
  income, 
  expense, 
  balance, 
  savedBalance, 
  loading, 
  onToggleVisibility, 
  isVisible,
  onOpenAdjust,
  onOpenSave
}) {
  
  const format = (value) => {
    if (loading) return "...";
    if (!isVisible) return "R$ ****";
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
      
      {/* --- CARTÃO PRINCIPAL (SALDO) --- 
          Mantém amarelo nos dois modos para destaque, mas ajustamos a sombra.
      */}
      <div className="md:col-span-6 bg-dim-yellow text-black p-6 rounded-2xl shadow-xl dark:shadow-none relative overflow-hidden flex flex-col justify-between min-h-[180px]">
        <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-sm opacity-80 uppercase tracking-wider">Saldo Atual</span>
            <div className="flex gap-2">
                <button onClick={onOpenAdjust} className="p-2 bg-black/10 rounded-full hover:bg-black/20 transition-colors">
                    <PenLine size={18} />
                </button>
                <button onClick={onToggleVisibility} className="p-2 bg-black/10 rounded-full hover:bg-black/20 transition-colors">
                    {isVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
            </div>
        </div>
        <div>
            <h3 className="text-4xl font-black tracking-tight">{format(balance)}</h3>
        </div>
        <div className="mt-4 pt-4 border-t border-black/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Lock size={16} className="opacity-60" />
                <span className="text-sm font-medium">Guardado: <strong>{format(savedBalance)}</strong></span>
            </div>
            <button onClick={onOpenSave} className="text-xs font-bold bg-black text-white px-3 py-1.5 rounded-lg hover:bg-black/80 transition-transform active:scale-95">
                {isVisible ? 'Gerenciar' : 'Ver'}
            </button>
        </div>
      </div>

      {/* --- CARTÃO DE ENTRADAS --- 
          Claro: Fundo Branco + Borda Cinza
          Escuro: Fundo Cinza Escuro + Borda Escura
      */}
      <div className="md:col-span-3 bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-5 rounded-2xl flex flex-col justify-center gap-2 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-2 text-emerald-500 mb-1">
            <div className="p-1.5 bg-emerald-500/10 rounded-md"><TrendingUp size={18} /></div>
            <span className="text-xs font-bold uppercase">Entradas</span>
        </div>
        <span className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">{format(income)}</span>
        <span className="text-xs text-gray-500 dark:text-dim-muted">Neste período</span>
      </div>

      {/* --- CARTÃO DE SAÍDAS --- */}
      <div className="md:col-span-3 bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-5 rounded-2xl flex flex-col justify-center gap-2 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center gap-2 text-red-500 mb-1">
            <div className="p-1.5 bg-red-500/10 rounded-md"><TrendingDown size={18} /></div>
            <span className="text-xs font-bold uppercase">Saídas</span>
        </div>
        <span className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">{format(expense)}</span>
        <span className="text-xs text-gray-500 dark:text-dim-muted">Neste período</span>
      </div>

    </div>
  );
}