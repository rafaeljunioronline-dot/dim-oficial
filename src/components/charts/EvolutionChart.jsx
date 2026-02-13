import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { format } from 'date-fns';

export function EvolutionChart({ transactions, theme }) {
  
  // Lógica de dados (Mantida)
  const data = transactions.reduce((acc, curr) => {
    const dateKey = format(new Date(curr.transaction_date), 'dd/MM');
    if (!acc[dateKey]) acc[dateKey] = { name: dateKey, income: 0, expense: 0 };
    if (curr.type === 'INCOME') acc[dateKey].income += Number(curr.amount);
    if (curr.type === 'EXPENSE') acc[dateKey].expense += Number(curr.amount);
    return acc;
  }, {});

  const chartData = Object.values(data);

  if (chartData.length === 0) {
    return <div className="h-full flex items-center justify-center text-gray-400 dark:text-dim-muted text-sm">Sem dados para este período</div>;
  }

  // --- CORES DINÂMICAS ---
  const isDark = theme === 'dark';
  const axisColor = isDark ? '#71717a' : '#9ca3af'; // Cor do texto dos eixos
  const gridColor = isDark ? '#27272a' : '#e5e7eb'; // Cor das linhas de fundo
  const tooltipBg = isDark ? '#18181b' : '#ffffff'; // Fundo do tooltip
  const tooltipBorder = isDark ? '#27272a' : '#e5e7eb'; // Borda do tooltip
  const tooltipText = isDark ? '#fff' : '#000'; // Texto do tooltip

  return (
    <div className="w-full h-[300px]">
      <h3 className="text-gray-900 dark:text-white font-bold mb-4 ml-2 transition-colors">Fluxo de Caixa</h3>
      
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          
          <XAxis 
            dataKey="name" 
            stroke={axisColor} 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          
          <YAxis 
            stroke={axisColor} 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
            tickFormatter={(value) => `R$${value}`} 
          />
          
          <Tooltip 
            contentStyle={{ 
                backgroundColor: tooltipBg, 
                borderColor: tooltipBorder, 
                borderRadius: '12px', 
                color: tooltipText,
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
            }}
            itemStyle={{ fontSize: '12px' }}
          />
          
          <Area type="monotone" dataKey="income" name="Entradas" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
          <Area type="monotone" dataKey="expense" name="Saídas" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}