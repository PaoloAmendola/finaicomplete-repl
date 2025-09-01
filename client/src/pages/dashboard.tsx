import { 
  ArrowUpDown, CreditCard, TrendingUp, Target, ShoppingCart, Car, 
  DollarSign, AlertTriangle, Calendar, ChevronRight, Lightbulb,
  Brain, ArrowRight, Clock, TrendingDown, Eye, Repeat, Bot, RefreshCw,
  Wallet, AlertCircle, Calculator, Plus, BarChart3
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
    {
      title: "Atenção com Delivery",
      description: "Seus gastos com delivery aumentaram 40% este mês"
    },
    {
      title: "Oportunidade de Economia", 
      description: "Você pode economizar R$ 340 renegociando internet + celular"
    },
    {
      title: "Projeção Mensal",
      description: "No ritmo atual, vai sobrar R$ 400 no fim do mês"
    },
    {
      title: "Meta Viagem",
      description: "No ritmo atual, atinge em 8 meses vs 6 planejados"
    },
    {
      title: "Simulação",
      description: "Cortando delivery, antecipa meta em 2 meses"
    }
  ];

  // Dados para gráficos e listas
  const overdueCount = 0;
  const overdueAmount = 0;
  
  const chartData = [
    { name: 'Alimentação', value: 800, color: '#ff6b6b' },
    { name: 'Transporte', value: 400, color: '#4a9eff' },  
    { name: 'Moradia', value: 1200, color: '#ffeb3b' },
    { name: 'Saúde', value: 200, color: '#00ff88' },
    { name: 'Entretenimento', value: 300, color: '#ff9500' }
  ];

  const proximosVencimentos = [
    {
      name: "Cartão Nubank",
      amount: "450.00",
      urgencia: "crítica",
      mensagem: "Vence hoje"
    },
    {
      name: "Aluguel",
      amount: "1200.00", 
      urgencia: "alta",
      mensagem: "Vence amanhã"
    },
    {
      name: "Internet",
      amount: "89.90",
      urgencia: "média", 
      mensagem: "Vence em 3 dias"
    }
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

      {/* Cards Grid - 2 colunas simples */}
      <div className="grid grid-cols-2 gap-4">
        {/* RECEITAS MÊS */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-success/15">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">RECEITAS MÊS</p>
              <p className="card-value-large text-success" data-testid="monthly-income">
                R$ {monthlyIncome.toLocaleString('pt-BR')}
              </p>
              <p className="card-subtitle">+5% vs anterior</p>
            </div>
          </div>
        </Card>

        {/* DESPESAS MÊS */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-danger/15">
              <TrendingDown className="w-5 h-5 text-danger" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">DESPESAS MÊS</p>
              <p className="card-value-large text-danger" data-testid="monthly-expenses">
                R$ {monthlyExpenses.toLocaleString('pt-BR')}
              </p>
              <p className="card-subtitle">65% do orçamento</p>
            </div>
          </div>
        </Card>

        {/* DÍVIDAS ATRASO */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-warning/15">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">DÍVIDAS ATRASO</p>
              <p className="card-value-large text-warning" data-testid="overdue-debts">
                {overdueCount} contas
              </p>
              <p className="card-subtitle">R$ {overdueAmount.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </Card>

        {/* PARCELAS CARTÃO */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-warning/15">
              <CreditCard className="w-5 h-5 text-warning" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">PARCELAS CARTÃO</p>
              <p className="card-value-large text-warning">
                R$ 0,00
              </p>
              <p className="card-subtitle">Total parcelado</p>
            </div>
          </div>
        </Card>

        {/* METAS ATIVAS */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-info/15">
              <Target className="w-5 h-5 text-info" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">METAS ATIVAS</p>
              <p className="card-value-large text-info">
                {mockFinancialGoals.length} metas
              </p>
              <p className="card-subtitle">0% progresso</p>
            </div>
          </div>
        </Card>

        {/* PROJEÇÃO MÊS */}
        <Card className="dashboard-card">
          <div className="card-header-compact">
            <div className="card-icon-circle bg-info/15">
              <Eye className="w-5 h-5 text-info" />
            </div>
            <div className="card-content-main">
              <p className="card-title-small">PROJEÇÃO MÊS</p>
              <p className="card-value-large text-info">
                R$ {currentBalance.toLocaleString('pt-BR')}
              </p>
              <p className="card-subtitle">Sobra projetada</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Análise de Gastos por Categoria */}
      <Card className="modern-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <PieChart className="w-5 h-5 text-primary" />
            Análise de Gastos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {chartData.slice(0, 4).map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-xs text-muted-foreground">{item.name}</span>
                <span className="text-xs font-medium ml-auto">R$ {item.value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Próximos Vencimentos */}
      <Card className="modern-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-primary" />
            Próximos Vencimentos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {proximosVencimentos.slice(0, 3).map((bill, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  bill.urgencia === 'crítica' ? 'bg-danger/20' :
                  bill.urgencia === 'alta' ? 'bg-warning/20' : 'bg-primary/20'
                }`}>
                  <Calendar className={`w-4 h-4 ${
                    bill.urgencia === 'crítica' ? 'text-danger' :
                    bill.urgencia === 'alta' ? 'text-warning' : 'text-primary'
                  }`} />
                </div>
                <div>
                  <p className="text-sm font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">{bill.mensagem}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">R$ {parseFloat(bill.amount).toFixed(2)}</p>
                <Badge variant={bill.urgencia === 'crítica' ? 'destructive' : 'secondary'} className="text-xs">
                  {bill.urgencia}
                </Badge>
              </div>
            </div>
          ))}
          
          <Button variant="outline" className="w-full" onClick={() => setLocation('/bills')}>
            Ver Todas as Contas
          </Button>
        </CardContent>
      </Card>

      {/* Insights Inteligentes */}
      <Card className="modern-card border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Brain className="w-5 h-5 text-primary" />
            Insight Inteligente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">{insights[currentInsight].title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {insights[currentInsight].description}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setCurrentInsight((prev) => (prev + 1) % insights.length)}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Próximo Insight
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setLocation('/ai-chat')}>
                <Bot className="w-4 h-4 mr-2" />
                Perguntar à IA
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ações Rápidas */}
      <div className="grid grid-cols-3 gap-3 mt-6">
        <Button 
          onClick={() => setLocation('/transactions')}
          className="h-16 flex flex-col items-center justify-center gap-1 bg-success text-success-foreground hover:bg-success/90"
        >
          <Plus className="w-5 h-5" />
          <span className="text-xs">Adicionar</span>
        </Button>
        
        <Button 
          onClick={() => setLocation('/ai-chat')}
          className="h-16 flex flex-col items-center justify-center gap-1 bg-info text-white hover:bg-info/90"
          style={{ backgroundColor: 'var(--info)' }}
        >
          <Bot className="w-5 h-5" />
          <span className="text-xs">IA Chat</span>
        </Button>
        
        <Button 
          onClick={() => setLocation('/planning')}
          className="h-16 flex flex-col items-center justify-center gap-1 bg-warning text-black hover:bg-warning/90"
          style={{ backgroundColor: 'var(--warning)' }}
        >
          <Target className="w-5 h-5" />
          <span className="text-xs">Planejamento</span>
        </Button>
      </div>
    </div>
  );
}
