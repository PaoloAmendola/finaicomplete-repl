import { 
  ArrowUpDown, CreditCard, TrendingUp, Target, ShoppingCart, Car, 
  DollarSign, AlertTriangle, Calendar, ChevronRight, Lightbulb,
  Brain, ArrowRight, Clock, TrendingDown, Eye, Repeat
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { mockTransactions, mockFinancialGoals, mockBills } from "@/data/mock-data";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentInsight, setCurrentInsight] = useState(0);

  // Dados calculados
  const currentBalance = 2847.30;
  const totalDebts = 1583.63;
  const futureBills = 3890.00;
  const netResult = currentBalance - totalDebts - futureBills;
  const monthlyIncome = 4500.00;
  const monthlyExpenses = 2653.70;

  // Status financeiro
  const getFinancialStatus = () => {
    if (netResult > 500) return { status: "success", text: "Situação tranquila", color: "text-success" };
    if (netResult >= 0) return { status: "warning", text: "Atenção com gastos", color: "text-warning" };
    return { status: "danger", text: "Situação crítica", color: "text-danger" };
  };

  const financialStatus = getFinancialStatus();

  // Dados para gráfico de despesas
  const expenseCategories = [
    { name: "Alimentação", value: 456, color: "#ff6b6b" },
    { name: "Transporte", value: 234, color: "#4a9eff" },
    { name: "Moradia", value: 1800, color: "#ffeb3b" },
    { name: "Outros", value: 163.70, color: "#8b5cf6" }
  ];

  // Próximos vencimentos
  const upcomingBills = [
    { name: "Conta de Luz", amount: 189.50, days: 0, urgency: "today" },
    { name: "Internet", amount: 89.90, days: 1, urgency: "tomorrow" },
    { name: "Cartão Nubank", amount: 347.50, days: 3, urgency: "soon" },
    { name: "Plano Saúde", amount: 125.00, days: 5, urgency: "normal" }
  ];

  // Insights rotativos
  const insights = [
    "Seus gastos com delivery aumentaram 40% este mês",
    "Você pode economizar R$ 340 renegociando internet + celular",
    "No ritmo atual, vai sobrar R$ 400 no fim do mês",
    "Meta viagem: no ritmo atual, atinge em 8 meses vs 6 planejados",
    "Simulação: cortando delivery, antecipa meta em 2 meses"
  ];

  const handleQuickAction = (action: string) => {
    toast({
      title: `${action} selecionado`,
      description: "Funcionalidade em desenvolvimento",
    });
  };

  const getBillUrgencyStyle = (urgency: string) => {
    switch (urgency) {
      case "today": return "bg-danger text-white animate-pulse";
      case "tomorrow": return "bg-warning text-black";
      case "soon": return "bg-yellow-500 text-black";
      default: return "bg-card";
    }
  };

  return (
    <div className="page-content space-y-4">
      {/* Semáforo Financeiro */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Resumo Financeiro Consolidado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mobile-grid-2 mb-4">
            <div className="bg-success/10 p-3 rounded-lg border border-success/20 touch-target">
              <div className="flex items-center space-x-2">
                <span className="text-lg">💰</span>
                <span className="text-xs text-muted-foreground">TENHO</span>
              </div>
              <p className="text-lg font-bold text-success" data-testid="current-balance">
                R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-danger/10 p-3 rounded-lg border border-danger/20 touch-target">
              <div className="flex items-center space-x-2">
                <span className="text-lg">🔴</span>
                <span className="text-xs text-muted-foreground">DEVO</span>
              </div>
              <p className="text-lg font-bold text-danger" data-testid="total-debts">
                R$ {totalDebts.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="bg-info/10 p-3 rounded-lg border border-info/20 touch-target">
              <div className="flex items-center space-x-2">
                <span className="text-lg">🔵</span>
                <span className="text-xs text-muted-foreground">A PAGAR</span>
              </div>
              <p className="text-lg font-bold text-info" data-testid="future-bills">
                R$ {futureBills.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className={`bg-${financialStatus.status}/10 p-3 rounded-lg border border-${financialStatus.status}/20`}>
              <div className="flex items-center space-x-2">
                <span className="text-lg">✅</span>
                <span className="text-xs text-muted-foreground">RESULTADO</span>
              </div>
              <p className={`text-lg font-bold ${financialStatus.color}`} data-testid="net-result">
                {netResult >= 0 ? 'SOBRA' : 'FALTA'} R$ {Math.abs(netResult).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
              <p className={`text-xs ${financialStatus.color}`}>{financialStatus.text}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards Principais 2x2 */}
      <div className="grid grid-cols-2 gap-4">
        {/* Receitas Mês */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-sm font-medium">Receitas Mês</span>
            </div>
            <p className="text-2xl font-bold text-success" data-testid="monthly-income">
              R$ {monthlyIncome.toLocaleString('pt-BR')}
            </p>
            <Progress value={78} className="mb-2" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Meta: 78% atingida</p>
              <p className="text-xs text-success">+5% vs mês anterior</p>
              <p className="text-xs text-info">Próximas: R$ 1.200 em 5 dias</p>
            </div>
          </CardContent>
        </Card>

        {/* Despesas Mês */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingDown className="w-4 h-4 text-danger" />
              <span className="text-sm font-medium">Despesas Mês</span>
            </div>
            <p className="text-2xl font-bold text-danger" data-testid="monthly-expenses">
              R$ {monthlyExpenses.toLocaleString('pt-BR')}
            </p>
            <Progress value={65} className="mb-2" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">65% do orçamento</p>
              <p className="text-xs text-warning">⚠️ 15% acima do planejado</p>
              <p className="text-xs">Top: Alimentação (R$ 456)</p>
            </div>
          </CardContent>
        </Card>

        {/* Dívidas em Atraso */}
        <Card className="border-danger/50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-danger" />
              <span className="text-sm font-medium">Dívidas em Atraso</span>
            </div>
            <Badge variant="destructive" className="mb-2">3 contas vencidas</Badge>
            <div className="space-y-1">
              <p className="text-sm">Original: R$ 536,40</p>
              <p className="text-sm text-warning">Juros: R$ 47,23</p>
              <p className="text-lg font-bold text-danger" data-testid="overdue-debts">
                TOTAL: R$ 583,63
              </p>
            </div>
            <Button size="sm" variant="destructive" className="w-full mt-2" onClick={() => setLocation('/bills')}>
              RESOLVER AGORA
            </Button>
          </CardContent>
        </Card>

        {/* Custos Fixos */}
        <Card className="border-warning/40 bg-gradient-to-br from-warning/5 to-warning/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-warning/20 rounded-lg">
                  <Repeat className="w-4 h-4 text-warning" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Custos Fixos</h3>
                  <p className="text-xs text-muted-foreground">Mensais</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-warning">R$ 3.413</p>
                <p className="text-xs text-muted-foreground">por mês</p>
              </div>
            </div>
            
            {/* Breakdown por categoria */}
            <div className="space-y-2.5 mb-4">
              <div className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-base">🏠</span>
                  <span className="text-sm font-medium">Essenciais</span>
                </div>
                <span className="text-sm font-bold">R$ 2.147</span>
              </div>
              <div className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-base">📱</span>
                  <span className="text-sm font-medium">Assinaturas</span>
                </div>
                <span className="text-sm font-bold">R$ 206</span>
              </div>
              <div className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <span className="text-base">🔧</span>
                  <span className="text-sm font-medium">Serviços</span>
                </div>
                <span className="text-sm font-bold">R$ 846</span>
              </div>
            </div>
            
            {/* Indicador de comprometimento */}
            <div className="bg-warning/15 border border-warning/30 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-foreground">Renda Comprometida</span>
                <span className="text-xl font-bold text-warning">75.8%</span>
              </div>
              <Progress value={75.8} className="h-2.5 mb-2" />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Limite recomendado: 65%</span>
                <span className="text-warning font-medium">Acima do ideal</span>
              </div>
            </div>
            
            {/* Oportunidade de economia */}
            <div className="bg-success/15 border border-success/30 rounded-lg p-2.5 mb-3">
              <div className="flex items-center space-x-2">
                <Lightbulb className="w-4 h-4 text-success" />
                <span className="text-sm font-semibold text-success">Economia potencial: R$ 126/mês</span>
              </div>
            </div>
            
            <Button size="sm" variant="outline" className="w-full font-medium" onClick={() => setLocation('/fixed-costs')}>
              Gerenciar Custos Fixos
            </Button>
          </CardContent>
        </Card>

        {/* Metas Ativas */}
        <Card className="border-primary/40 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-primary/20 rounded-lg">
                  <Target className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Metas Ativas</h3>
                  <p className="text-xs text-muted-foreground">3 objetivos</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">64%</p>
                <p className="text-xs text-muted-foreground">progresso</p>
              </div>
            </div>
            
            {/* Meta principal em destaque */}
            <div className="bg-background/50 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-base">✈️</span>
                  <span className="text-sm font-semibold">Viagem Europa</span>
                </div>
                <Badge variant="secondary" className="text-warning border-warning/40 bg-warning/10">
                  Atrasada
                </Badge>
              </div>
              <Progress value={40} className="h-2.5 mb-2" />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">R$ 3.200 de R$ 8.000</span>
                <span className="text-warning font-medium">40%</span>
              </div>
            </div>
            
            {/* Resumo das outras metas */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-base">🚗</span>
                  <span className="font-medium">Carro</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Progress value={75} className="w-12 h-1.5" />
                  <span className="text-xs font-medium text-success">75%</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-base">🏠</span>
                  <span className="font-medium">Casa</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Progress value={88} className="w-12 h-1.5" />
                  <span className="text-xs font-medium text-success">88%</span>
                </div>
              </div>
            </div>
            
            {/* Necessário economizar */}
            <div className="bg-primary/15 border border-primary/30 rounded-lg p-2.5 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Necessário economizar</span>
                <span className="text-base font-bold text-primary" data-testid="required-savings">R$ 890/mês</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Para atingir todas as metas no prazo</p>
            </div>
            
            <Button size="sm" variant="outline" className="w-full font-medium" onClick={() => setLocation('/planning')}>
              Ver Planejamento Completo
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Alertas Críticos */}
      <div className="space-y-2">
        <Alert className="border-danger bg-danger/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            🚨 <strong>3 contas vencidas</strong> - Total: R$ 583,63
          </AlertDescription>
        </Alert>
        <Alert className="border-warning bg-warning/5">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            ⚠️ <strong>Meta viagem atrasada</strong> - Aumente economia em R$ 200/mês
          </AlertDescription>
        </Alert>
        <Alert className="border-info bg-info/5">
          <Lightbulb className="h-4 w-4" />
          <AlertDescription>
            💡 <strong>Oportunidade:</strong> economize R$ 150 cancelando 3 assinaturas
          </AlertDescription>
        </Alert>
      </div>

      {/* Próximos Vencimentos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Próximos Vencimentos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {upcomingBills.map((bill, index) => (
              <div 
                key={index}
                className={`min-w-[140px] p-3 rounded-lg ${getBillUrgencyStyle(bill.urgency)}`}
                data-testid={`upcoming-bill-${index}`}
              >
                <p className="text-xs font-medium mb-1">
                  {bill.days === 0 ? 'HOJE' : bill.days === 1 ? 'AMANHÃ' : `${bill.days} DIAS`}
                </p>
                <p className="font-bold">R$ {bill.amount.toFixed(2)}</p>
                <p className="text-xs">{bill.name}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Análise Rápida */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Gastos por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {expenseCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {expenseCategories.map((category) => (
                <div key={category.name} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-xs">{category.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Preview Planejamento */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Preview Planejamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="text-lg">📊</span>
              <p className="text-sm">Projeção: saldo positivo próximos 6 meses</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">🎯</span>
              <p className="text-sm">Meta viagem: 2 meses atrasada, +R$ 200/mês</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">🎲</span>
              <p className="text-sm">Simulação: cortando delivery, atinge meta 2 meses antes</p>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setLocation('/planning')}>
              Ver Planejamento Completo
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Ações Rápidas */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="flex items-center justify-between p-4 h-auto">
          <span>Resolver Dívidas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button variant="outline" className="flex items-center justify-between p-4 h-auto">
          <span>Pagar Faturas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button variant="outline" className="flex items-center justify-between p-4 h-auto" onClick={() => setLocation('/planning')}>
          <span>Ajustar Metas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button variant="outline" className="flex items-center justify-between p-4 h-auto">
          <span>Conversar com IA</span>
          <Brain className="w-4 h-4" />
        </Button>
      </div>

      {/* Insights Automáticos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2">
            <Lightbulb className="w-5 h-5" />
            <span>Insight Financeiro</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="text-sm flex-1" data-testid="financial-insight">
              {insights[currentInsight]}
            </p>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setCurrentInsight((prev) => (prev + 1) % insights.length)}
              data-testid="next-insight"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
