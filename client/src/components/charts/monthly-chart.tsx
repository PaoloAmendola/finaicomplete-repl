import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { monthlyChartData } from '@/data/mock-data';

export default function MonthlyChart() {
  return (
    <div className="bg-card rounded-xl p-4">
      <h3 className="text-lg font-semibold mb-4">Resumo Mensal</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#888888', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#888888', fontSize: 12 }}
              tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
            />
            <Legend 
              wrapperStyle={{ color: '#ffffff' }}
            />
            <Bar 
              dataKey="receitas" 
              fill="hsl(142, 100%, 50%)" 
              name="Receitas"
              radius={[2, 2, 0, 0]}
            />
            <Bar 
              dataKey="gastos" 
              fill="hsl(0, 72%, 70%)" 
              name="Gastos"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
