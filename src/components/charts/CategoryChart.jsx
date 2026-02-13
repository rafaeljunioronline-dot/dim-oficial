import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const COLORS = ['#facc15', '#ef4444', '#3b82f6', '#10b981', '#a855f7', '#f97316', '#64748b'];

export function CategoryChart({ transactions, theme, type = 'EXPENSE' }) {
  
  const filtered = transactions.filter(t => t.type === type);
  const data = filtered.reduce((acc, curr) => {
        const cat = curr.category || 'Outros';
        if (!acc[cat]) acc[cat] = 0;
        acc[cat] += Number(curr.amount);
        return acc;
    }, {});

  const chartData = Object.entries(data).map(([name, value]) => ({ name, value }));

  // --- CORES DINÂMICAS ---
  const isDark = theme === 'dark';
  const tooltipBg = isDark ? '#18181b' : '#ffffff';
  const tooltipBorder = isDark ? '#27272a' : '#e5e7eb';
  const tooltipText = isDark ? '#fff' : '#000';

  if (chartData.length === 0) {
    return (
        <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-dim-muted text-sm opacity-50">
            <p>Sem dados de {type === 'EXPENSE' ? 'despesas' : 'receitas'}</p>
        </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
      <h3 className="text-gray-900 dark:text-white font-bold mb-4 ml-2 transition-colors">
        {type === 'EXPENSE' ? '💸 Para onde foi?' : '💰 De onde veio?'}
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip 
             contentStyle={{ 
                 backgroundColor: tooltipBg, 
                 borderColor: tooltipBorder, 
                 borderRadius: '12px', 
                 color: tooltipText,
                 boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
             }}
             formatter={(value) => `R$ ${value}`}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            wrapperStyle={{ color: isDark ? '#fff' : '#000' }} // <--- Cor da Legenda
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}