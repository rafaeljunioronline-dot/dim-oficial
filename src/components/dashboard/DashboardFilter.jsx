import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, subDays, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState, useEffect } from 'react';

export function DashboardFilter({ onFilterChange }) {
  const [period, setPeriod] = useState('MONTH'); // DAY, WEEK, MONTH
  const [currentDate, setCurrentDate] = useState(new Date());

  // ... (LÓGICA DE DATAS MANTIDA IGUAL) ...
  useEffect(() => {
    let start, end;
    if (period === 'DAY') {
        start = currentDate;
        end = currentDate;
    } else if (period === 'WEEK') {
        start = startOfWeek(currentDate, { weekStartsOn: 1 });
        end = endOfWeek(currentDate, { weekStartsOn: 1 });
    } else {
        start = startOfMonth(currentDate);
        end = endOfMonth(currentDate);
    }
    onFilterChange({ start, end });
  }, [period, currentDate]);

  const handlePrev = () => {
    if (period === 'DAY') setCurrentDate(subDays(currentDate, 1));
    else if (period === 'WEEK') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNext = () => {
    if (period === 'DAY') setCurrentDate(addDays(currentDate, 1));
    else if (period === 'WEEK') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addMonths(currentDate, 1));
  };

  const formatLabel = () => {
    if (period === 'DAY') return format(currentDate, "dd 'de' MMMM", { locale: ptBR });
    if (period === 'MONTH') return format(currentDate, "MMMM 'de' yyyy", { locale: ptBR });
    
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    // Se for mesmo mês: 01 - 07 Outubro
    if (start.getMonth() === end.getMonth()) {
        return `${format(start, 'dd')} - ${format(end, 'dd')} de ${format(end, 'MMMM', { locale: ptBR })}`;
    }
    return `${format(start, 'dd MMM')} - ${format(end, 'dd MMM', { locale: ptBR })}`;
  };

  return (
    // MUDANÇA VISUAL AQUI:
    // Claro: bg-white border-gray-200 shadow-sm
    // Escuro: bg-dim-gray border-dim-border
    <div className="flex items-center gap-2 bg-white dark:bg-dim-gray border border-gray-200 dark:border-dim-border p-1.5 rounded-xl shadow-sm dark:shadow-none transition-colors">
      
      {/* Botões de Período */}
      <div className="flex bg-gray-100 dark:bg-black/40 rounded-lg p-1">
        {['DAY', 'WEEK', 'MONTH'].map((p) => (
            <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                    period === p 
                    ? 'bg-dim-yellow text-black shadow-md' 
                    : 'text-gray-500 dark:text-dim-muted hover:text-black dark:hover:text-white'
                }`}
            >
                {p === 'DAY' ? 'Dia' : p === 'WEEK' ? 'Semana' : 'Mês'}
            </button>
        ))}
      </div>

      {/* Navegação de Data */}
      <div className="flex items-center gap-2 px-2 border-l border-gray-200 dark:border-dim-border ml-1">
        <button onClick={handlePrev} className="p-1 text-gray-500 dark:text-dim-muted hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors">
            <ChevronLeft size={18} />
        </button>
        
        <div className="flex items-center gap-2 min-w-[140px] justify-center text-sm font-bold text-gray-700 dark:text-white">
            <Calendar size={14} className="text-gray-400 dark:text-dim-muted" />
            <span className="capitalize">{formatLabel()}</span>
        </div>

        <button onClick={handleNext} className="p-1 text-gray-500 dark:text-dim-muted hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors">
            <ChevronRight size={18} />
        </button>
      </div>

    </div>
  );
}