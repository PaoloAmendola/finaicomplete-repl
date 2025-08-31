import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { projectionData } from '@/data/mock-data';

export default function ProjectionChart() {
  return (
    <div className="bg-card rounded-xl p-4">
      <h3 className="text-lg font-semibold mb-4">Projeção 12 Meses</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projectionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis 
              dataKey="month" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#888888', fontSize: 10 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#888888', fontSize: 10 }}
              tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="hsl(142, 100%, 50%)"
              fill="hsl(142, 100%, 50%)"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4">
        <div className="text-center">
          <p className="text-lg font-bold text-success">R$ 47.011</p>
          <p className="text-xs text-muted-foreground">Projeção 12m</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-primary">R$ 34.164</p>
          <p className="text-xs text-muted-foreground">Economia Total</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-warning">+266%</p>
          <p className="text-xs text-muted-foreground">Crescimento</p>
        </div>
      </div>
    </div>
  );
}
