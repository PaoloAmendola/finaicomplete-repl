import { 
  ArrowUpDown, CreditCard, TrendingUp, Target, ShoppingCart, Car, 
  DollarSign, AlertTriangle, Calendar, ChevronRight, Lightbulb,
  Brain, ArrowRight, Clock, TrendingDown, Eye, Repeat, Bot, RefreshCw,
  Wallet, AlertCircle, Calculator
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
import AIChat from "@/components/ai-chat/ai-chat";

export default function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentInsight, setCurrentInsight] = useState(0);

  // Cálculos dinâmicos baseados nos dados reais
  const calculateFinancialData = () => {
    // Calcular saldo atual baseado nas transações
    const totalIncome = mockTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const totalExpenses = mockTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    
    const currentBalance = totalIncome - totalExpenses;

    // Calcular receitas e despesas do mês atual
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyIncome = mockTransactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'income' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const monthlyExpenses = mockTransactions
      .filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
      })
      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

    // Calcular dívidas totais de cartões (simulado)
    const totalDebts = 1583.63; // Manter valor simulado por enquanto

    // Calcular contas futuras
    const futureBills = mockBills
      .filter(bill => new Date(bill.dueDate) > new Date())
      .reduce((sum, bill) => sum + parseFloat(bill.amount), 0);

    const netResult = currentBalance - totalDebts - futureBills;

    return {
      currentBalance,
      totalDebts,
      futureBills,
      netResult,
      monthlyIncome,
      monthlyExpenses
    };
  };

  const financialData = calculateFinancialData();
  const { currentBalance, totalDebts, futureBills, netResult, monthlyIncome, monthlyExpenses } = financialData;

  // Status financeiro
  const getFinancialStatus = () => {
    if (netResult > 500) return { status: "success", text: "Situação tranquila", color: "text-success" };
    if (netResult >= 0) return { status: "warning", text: "Atenção com gastos", color: "text-warning" };
    return { status: "danger", text: "Situação crítica", color: "text-danger" };
  };

  const financialStatus = getFinancialStatus();

  // Dados para gráfico de despesas (dinâmicos)
  const expenseCategories = (() => {
    const categoryTotals: { [key: string]: number } = {};
    
    mockTransactions
      .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === new Date().getMonth())
      .forEach(t => {
        const category = t.category;
        categoryTotals[category] = (categoryTotals[category] || 0) + Math.abs(parseFloat(t.amount));
      });

    const colors = ["#ff6b6b", "#4a9eff", "#ffeb3b", "#8b5cf6", "#00ff88", "#ff9500"];
    
    return Object.entries(categoryTotals).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    }));
  })();

  // Próximos vencimentos (dinâmicos)
  const upcomingBills = (() => {
    const today = new Date();
    return mockBills
      .filter(bill => new Date(bill.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 4)
      .map(bill => {
        const dueDate = new Date(bill.dueDate);
        const diffTime = dueDate.getTime() - today.getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let urgency = "normal";
        if (days === 0) urgency = "today";
        else if (days === 1) urgency = "tomorrow";
        else if (days <= 3) urgency = "soon";
        
        return {
          name: bill.name,
          amount: parseFloat(bill.amount),
          days,
          urgency
        };
      });
  })();

  // Insights rotativos
  const insights = [
    "Seus gastos com delivery aumentaram 40% este mês",
    "Você pode economizar R$ 340 renegociando internet + celular",
    "No ritmo atual, vai sobrar R$ 400 no fim do mês",
    "Meta viagem: no ritmo atual, atinge em 8 meses vs 6 planejados",
    "Simulação: cortando delivery, antecipa meta em 2 meses"
  ];

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'resolver-dividas':
        setLocation('/bills');
        break;
      case 'pagar-faturas':
        setLocation('/bills');
        break;
      case 'conversar-ia':
        // O AI Chat já tem seu próprio botão flutuante que aparece quando necessário
        toast({
          title: "Assistente IA",
          description: "Clique no botão de chat que aparecerá no canto inferior direito!",
        });
        break;
      case 'ajustar-metas':
        setLocation('/planning');
        break;
      default:
        toast({
          title: `${action} selecionado`,
          description: "Funcionalidade em desenvolvimento",
        });
    }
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
    <div className="page-content space-y-6">
      {/* Header Principal moderno */}
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Visão completa da sua situação financeira
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-sm font-medium">
            Atualizado agora
          </Badge>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setLocation("/ai-chat")}>
              <Bot className="w-4 h-4" />
              <span className="ml-2 hidden sm:inline">IA</span>
            </Button>
            <Button variant="outline" size="sm" data-testid="refresh-data">
              <RefreshCw className="w-4 h-4" />
              <span className="ml-2 hidden sm:inline">Atualizar</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Painel de Controle Financeiro */}
      <div className="grid lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-4 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="w-5 h-5 text-primary" />
              Situação Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Saldo Atual */}
              <div className="financial-card bg-success/15 border-success/30">
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <Wallet className="financial-card-icon text-success" />
                    <span>Tenho</span>
                  </div>
                  <div className="financial-card-value-positive" data-testid="current-balance">
                    R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Disponível</p>
              </div>

              {/* Total de Dívidas */}
              <div className="financial-card bg-danger/15 border-danger/30">
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <AlertCircle className="financial-card-icon text-danger" />
                    <span>Devo</span>
                  </div>
                  <div className="financial-card-value-negative" data-testid="total-debts">
                    R$ {totalDebts.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Vencidas</p>
              </div>

              {/* Contas a Pagar */}
              <div className="financial-card bg-info/15 border-info/30">
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <Calendar className="financial-card-icon text-info" />
                    <span>A Pagar</span>
                  </div>
                  <div className="financial-card-value-info" data-testid="future-bills">
                    R$ {futureBills.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Este mês</p>
              </div>

              {/* Resultado */}
              <div className={`financial-card ${
                netResult >= 0 
                  ? 'bg-success/15 border-success/30' 
                  : 'bg-danger/15 border-danger/30'
              }`}>
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <TrendingUp className={`financial-card-icon ${netResult >= 0 ? 'text-success' : 'text-danger'}`} />
                    <span>Resultado</span>
                  </div>
                  <div className={netResult >= 0 ? 'financial-card-value-positive' : 'financial-card-value-negative'} data-testid="net-result">
                    {netResult >= 0 ? '+' : ''} R$ {netResult.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <p className={`text-xs ${financialStatus.color}`}>{financialStatus.text}</p>
              </div>
            </div>

            {/* Alerta de situação crítica */}
            {netResult < -1000 && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-danger/15 border border-danger/30 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-danger" />
                <p className="text-sm font-medium text-danger">
                  Situação crítica: déficit de R$ {Math.abs(netResult).toFixed(2)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cards de Performance */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Receitas */}
        <Card className="financial-card">
          <div className="financial-card-header">
            <div className="financial-card-title">
              <TrendingUp className="financial-card-icon text-success" />
              <span>Receitas</span>
            </div>
            <div className="financial-card-value-positive" data-testid="monthly-income">
              R$ {monthlyIncome.toLocaleString('pt-BR')}
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Este Mês</p>
            <Progress value={78} className="h-2" />
            
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-success/10 p-2 rounded">
                <span className="text-muted-foreground">Meta: </span>
                <span className="font-semibold text-success">78%</span>
              </div>
              <div className="bg-primary/10 p-2 rounded">
                <span className="text-muted-foreground">Crescimento: </span>
                <span className="font-semibold text-primary">+5%</span>
              </div>
            </div>
          </div>
          
          <div className="financial-card-actions">
            <Button variant="outline" size="sm" className="flex-1">
              <Target className="w-4 h-4 mr-2" />
              Ajustar Meta
            </Button>
          </div>
        </Card>

        {/* Despesas */}
        <Card className="financial-card">
          <div className="financial-card-header">
            <div className="financial-card-title">
              <TrendingDown className="financial-card-icon text-danger" />
              <span>Despesas</span>
            </div>
            <div className="financial-card-value-negative" data-testid="monthly-expenses">
              R$ {monthlyExpenses.toLocaleString('pt-BR')}
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Este Mês</p>
            <Progress value={65} className="h-2" />
            
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-warning/10 p-2 rounded">
                <span className="text-muted-foreground">Orçamento: </span>
                <span className="font-semibold text-warning">65%</span>
              </div>
              <div className="bg-info/10 p-2 rounded">
                <span className="text-muted-foreground">Maior: </span>
                <span className="font-semibold text-info">Moradia</span>
              </div>
            </div>
          </div>
          
          <div className="financial-card-actions">
            <Button variant="outline" size="sm" className="flex-1">
              <Calculator className="w-4 h-4 mr-2" />
              Analisar
            </Button>
          </div>
        </Card>

        {/* Dívidas em Atraso - Layout Retangular */}
        <Card className="border-danger/50 col-span-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-danger/20 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-danger" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Dívidas em Atraso</h3>
                  <p className="text-xs text-muted-foreground">Contas vencidas</p>
                </div>
              </div>
              <Badge variant="destructive" className="text-sm">3 contas vencidas</Badge>
            </div>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-background/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Valor Original</p>
                <p className="text-lg font-bold text-foreground">R$ 536,40</p>
              </div>
              <div className="bg-warning/10 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Juros Acumulados</p>
                <p className="text-lg font-bold text-warning">R$ 47,23</p>
              </div>
              <div className="bg-danger/10 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground mb-1">Total a Pagar</p>
                <p className="text-lg font-bold text-danger" data-testid="overdue-debts">R$ 583,63</p>
              </div>
            </div>
            
            <Button variant="destructive" className="w-full font-medium" onClick={() => setLocation('/bills')}>
              Resolver Agora - Evitar Mais Juros
            </Button>
          </CardContent>
        </Card>

        {/* Metas Ativas - Layout Retangular */}
        <Card className="border-primary/40 bg-gradient-to-br from-primary/5 to-primary/10 col-span-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-primary/20 rounded-lg">
                  <Target className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Metas Ativas</h3>
                  <p className="text-xs text-muted-foreground">3 objetivos em andamento</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-primary">64%</p>
                <p className="text-xs text-muted-foreground">progresso médio</p>
              </div>
            </div>
            
            {/* Todas as metas em grid horizontal */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* Viagem Europa */}
              <div className="bg-background/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1">
                    <span className="text-sm">✈️</span>
                    <span className="text-sm font-semibold">Viagem</span>
                  </div>
                  <Badge variant="secondary" className="text-xs text-warning bg-warning/20 border-warning/40">
                    Atrasada
                  </Badge>
                </div>
                <Progress value={40} className="h-2 mb-2" />
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">R$ 3.200 de R$ 8.000</p>
                  <p className="text-sm font-bold text-warning">40%</p>
                </div>
              </div>
              
              {/* Carro */}
              <div className="bg-background/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1">
                    <span className="text-sm">🚗</span>
                    <span className="text-sm font-semibold">Carro</span>
                  </div>
                  <Badge variant="secondary" className="text-xs text-success bg-success/20 border-success/40">
                    No prazo
                  </Badge>
                </div>
                <Progress value={75} className="h-2 mb-2" />
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">R$ 15.000 de R$ 20.000</p>
                  <p className="text-sm font-bold text-success">75%</p>
                </div>
              </div>
              
              {/* Casa */}
              <div className="bg-background/50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1">
                    <span className="text-sm">🏠</span>
                    <span className="text-sm font-semibold">Casa</span>
                  </div>
                  <Badge variant="secondary" className="text-xs text-success bg-success/20 border-success/40">
                    Adiantada
                  </Badge>
                </div>
                <Progress value={88} className="h-2 mb-2" />
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">R$ 44.000 de R$ 50.000</p>
                  <p className="text-sm font-bold text-success">88%</p>
                </div>
              </div>
            </div>
            
            {/* Necessário economizar */}
            <div className="bg-primary/15 border border-primary/30 rounded-lg p-3 mb-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Necessário economizar para atingir todas as metas no prazo</span>
                <span className="text-lg font-bold text-primary" data-testid="required-savings">R$ 890/mês</span>
              </div>
            </div>
            
            <Button variant="outline" className="w-full font-medium" onClick={() => setLocation('/planning')}>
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

      {/* Próximos Vencimentos - Design compacto */}
      <Card className="modern-card border-warning/30 bg-gradient-to-br from-warning/5 to-warning/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-warning" />
              <span className="text-lg">Próximos Vencimentos</span>
            </div>
            <Badge variant="outline" className="text-sm">
              {upcomingBills.length} contas
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingBills.map((bill, index) => (
            <div key={index} className={`p-3 rounded-lg border transition-all duration-200 modern-card ${getBillUrgencyStyle(bill.urgency)}`} data-testid={`upcoming-bill-${index}`}>
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{bill.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge 
                      variant={bill.urgency === "today" ? "destructive" : "outline"} 
                      className="text-xs h-5 px-1.5"
                    >
                      {bill.days === 0 ? "HOJE" : 
                       bill.days === 1 ? "AMANHÃ" : 
                       `${bill.days} dias`}
                    </Badge>
                    {bill.urgency === "today" && (
                      <span className="text-xs text-danger font-medium">URGENTE</span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-3">
                  <p className="font-bold text-sm">R$ {bill.amount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
          
          <Button 
            variant="outline" 
            className="w-full mt-4 h-9 text-sm" 
            onClick={() => setLocation('/bills')}
            data-testid="view-all-bills"
          >
            <ArrowRight className="w-4 h-4 mr-2" />
            Ver Todas as Contas
          </Button>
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
        <Button 
          variant="outline" 
          className="flex items-center justify-between p-4 h-auto"
          onClick={() => handleQuickAction('resolver-dividas')}
          data-testid="resolver-dividas-button"
        >
          <span>Resolver Dívidas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-between p-4 h-auto"
          onClick={() => handleQuickAction('pagar-faturas')}
          data-testid="pagar-faturas-button"
        >
          <span>Pagar Faturas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-between p-4 h-auto" 
          onClick={() => handleQuickAction('ajustar-metas')}
          data-testid="ajustar-metas-button"
        >
          <span>Ajustar Metas</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button 
          variant="outline" 
          className="flex items-center justify-between p-4 h-auto"
          onClick={() => handleQuickAction('conversar-ia')}
          data-testid="conversar-ia-button"
        >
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

      {/* AI Chat Component - Renderizado condicionalmente */}
      <AIChat />
    </div>
  );
}
