import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { expenseByCategory } from '@/data/mock-data';

export default function ExpenseChart() {
  return (
    <div className="bg-card rounded-xl p-4">
      <h3 className="text-lg font-semibold mb-4">Gastos por Categoria</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={expenseByCategory}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {expenseByCategory.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Legend 
              wrapperStyle={{ color: '#ffffff', fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4">
        {expenseByCategory.map((category) => (
          <div key={category.name} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: category.color }}
            />
            <span className="text-xs">{category.name} ({category.value}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
