import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Plus,
  Eye,
  AlertTriangle,
  DollarSign,
  CreditCard,
  Target,
  Calendar,
  ArrowRight,
  Bell,
  Lightbulb,
  Zap,
  Shield,
  PieChart,
  BarChart3,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Info
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import QuickActionsModal from "@/components/modals/quick-actions-modal";
import { api } from "@/lib/api";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar dados do dashboard
  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getDashboardData();
      setDashboardData(data);
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os dados do dashboard.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Função para recarregar dados
  const refreshDashboard = () => {
    loadDashboardData();
  };

  // Usar dados carregados ou fallback
  const financialData = dashboardData || {
    currentBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    netResult: 0,
    transactions: [],
    bills: [],
    goals: [],
    cards: [],
    expenseCategories: []
  };

  // Calcular insights e alertas baseados em dados reais
  const insights = useMemo(() => {
    if (!financialData.transactions.length) return [];

    const insights = [];
    const today = new Date();
    const thisMonth = today.getMonth();
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;

    // Análise de gastos por categoria
    const categorySpending = financialData.expenseCategories || [];
    const topCategory = categorySpending.reduce((max: any, cat: any) => 
      cat.value > (max?.value || 0) ? cat : max, null);

    if (topCategory) {
      insights.push({
        type: "warning",
        title: "Maior Categoria de Gastos",
        description: `${topCategory.name}: R$ ${topCategory.value.toFixed(2)} este mês`,
        action: "Analisar detalhes",
        actionFn: () => setLocation('/transactions')
      });
    }

    // Análise de fluxo de caixa
    const netResult = financialData.monthlyIncome - financialData.monthlyExpenses;
    if (netResult < 0) {
      insights.push({
        type: "danger",
        title: "Saldo Negativo",
        description: `Você gastou R$ ${Math.abs(netResult).toFixed(2)} a mais que ganhou`,
        action: "Ver sugestões",
        actionFn: () => setLocation('/planning')
      });
    } else if (netResult > 0) {
      insights.push({
        type: "success",
        title: "Saldo Positivo",
        description: `Sobrou R$ ${netResult.toFixed(2)} este mês. Considere investir!`,
        action: "Criar meta",
        actionFn: () => setShowQuickActions(true)
      });
    }

    // Análise de metas
    const activeGoals = (financialData.goals || []).filter((g: any) => g.isActive);
    if (activeGoals.length > 0) {
      const goalProgress = activeGoals.map((goal: any) => {
        const current = parseFloat(goal.currentAmount || '0');
        const target = parseFloat(goal.targetAmount || '1');
        return { ...goal, progress: (current / target) * 100 };
      });

      const nearCompletion = goalProgress.filter((g: any) => g.progress >= 80);
      if (nearCompletion.length > 0) {
        insights.push({
          type: "info",
          title: "Meta Quase Completa",
          description: `${nearCompletion[0].name} está ${nearCompletion[0].progress.toFixed(0)}% concluída`,
          action: "Ver detalhes",
          actionFn: () => setLocation('/planning')
        });
      }
    }

    return insights.slice(0, 3); // Máximo 3 insights
  }, [financialData]);

  // Calcular próximos vencimentos (5 dias)
  const upcomingBills = useMemo(() => {
    if (!financialData.bills.length) return [];

    const today = new Date();
    const fiveDaysFromNow = new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000);

    return financialData.bills
      .filter((bill: any) => {
        const dueDate = new Date(bill.dueDate);
        return dueDate >= today && dueDate <= fiveDaysFromNow && bill.status !== 'paid';
      })
      .sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);
  }, [financialData.bills]);

  // Calcular alertas importantes
  const alerts = useMemo(() => {
    const alerts = [];

    // Contas vencidas
    const overdueBills = (financialData.bills || []).filter((bill: any) => {
      const dueDate = new Date(bill.dueDate);
      return dueDate < new Date() && bill.status !== 'paid';
    });

    if (overdueBills.length > 0) {
      alerts.push({
        type: "danger",
        title: "Contas Vencidas",
        description: `${overdueBills.length} conta(s) em atraso`,
        icon: AlertCircle
      });
    }

    // Limite do cartão
    const cards = financialData.cards || [];
    const highUsageCards = cards.filter((card: any) => {
      const used = card.currentBill || 0;
      const limit = card.limit || 1;
      return (used / limit) > 0.8;
    });

    if (highUsageCards.length > 0) {
      alerts.push({
        type: "warning",
        title: "Limite do Cartão",
        description: `${highUsageCards.length} cartão(ões) com mais de 80% do limite`,
        icon: CreditCard
      });
    }

    // Saldo baixo
    if (financialData.currentBalance < 500) {
      alerts.push({
        type: "warning",
        title: "Saldo Baixo",
        description: "Saldo atual abaixo de R$ 500",
        icon: DollarSign
      });
    }

    return alerts;
  }, [financialData]);


  if (isLoading) {
    return (
      <div className="page-content">
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">Carregando dados financeiros...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content space-y-6">
      {/* Header Principal */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">FIN.AI Complete</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setLocation('/ai-chat')}>
            <Zap className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm">
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-danger rounded-full text-xs"></span>
            )}
          </Button>
          <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
            <span className="text-black text-sm font-bold">PA</span>
          </div>
        </div>
      </div>

      {/* Alertas Importantes */}
      {alerts.length > 0 && (
        <Card className="border-l-4 border-l-danger">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-danger" />
              Alertas Importantes
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {alerts.map((alert, index) => (
                <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                  <alert.icon className={`w-4 h-4 ${
                    alert.type === 'danger' ? 'text-danger' : 'text-warning'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Saldo Disponível */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Saldo disponível</p>
              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-success">
                  R$ {financialData.currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-success font-semibold flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  +12%
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Resultado mensal</p>
              <p className={`text-lg font-bold ${
                financialData.netResult >= 0 ? 'text-success' : 'text-danger'
              }`}>
                {financialData.netResult >= 0 ? '+' : ''}R$ {financialData.netResult.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards Grid - Estatísticas Principais */}
      <div className="grid grid-cols-2 gap-4">
        {/* RECEITAS MÊS */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-success/20 rounded-full flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-success" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-1">RECEITAS MÊS</p>
                <p className="text-2xl font-bold text-success">
                  R$ {financialData.monthlyIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-success">+5% vs anterior</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* DESPESAS MÊS */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-danger/20 rounded-full flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-danger" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-1">DESPESAS MÊS</p>
                <p className="text-2xl font-bold text-danger">
                  R$ {financialData.monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-warning">65% do orçamento</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* A PAGAR */}
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setLocation('/bills')}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-warning/20 rounded-full flex items-center justify-center">
                <Clock className="w-4 h-4 text-warning" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-1">A PAGAR</p>
                <p className="text-2xl font-bold text-warning">
                  {(financialData.pendingTransactions || []).length}
                </p>
                <p className="text-xs text-muted-foreground">
                  R$ {(financialData.pendingTransactions || [])
                    .reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount || '0')), 0)
                    .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AGENDADAS */}
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => setLocation('/bills')}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-info/20 rounded-full flex items-center justify-center">
                <Calendar className="w-4 h-4 text-info" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-1">AGENDADAS</p>
                <p className="text-2xl font-bold text-info">
                  {(financialData.scheduledTransactions || []).length}
                </p>
                <p className="text-xs text-muted-foreground">
                  R$ {(financialData.scheduledTransactions || [])
                    .reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount || '0')), 0)
                    .toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Próximos Vencimentos */}
      {upcomingBills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Próximos Vencimentos (5 dias)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingBills.map((bill: any, index: number) => {
                const daysLeft = Math.ceil((new Date(bill.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                const urgency = daysLeft <= 1 ? 'danger' : daysLeft <= 2 ? 'warning' : 'info';
                
                return (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        urgency === 'danger' ? 'bg-danger' : 
                        urgency === 'warning' ? 'bg-warning' : 'bg-info'
                      }`} />
                      <div>
                        <p className="font-medium">{bill.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {daysLeft === 0 ? 'Vence hoje' : 
                           daysLeft === 1 ? 'Vence amanhã' : 
                           `Vence em ${daysLeft} dias`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">R$ {parseFloat(bill.amount).toFixed(2)}</p>
                      <Badge variant={urgency === 'danger' ? 'destructive' : 'secondary'} className="text-xs">
                        {urgency === 'danger' ? 'Urgente' : 
                         urgency === 'warning' ? 'Atenção' : 'Em dia'}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
            <Button variant="outline" className="w-full mt-4" onClick={() => setLocation('/bills')}>
              Ver todas as contas
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Insights Inteligentes */}
      {insights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Insights Inteligentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className="p-4 rounded-lg border border-border bg-muted/20">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {insight.type === 'success' && <CheckCircle className="w-4 h-4 text-success" />}
                        {insight.type === 'warning' && <AlertTriangle className="w-4 h-4 text-warning" />}
                        {insight.type === 'danger' && <AlertCircle className="w-4 h-4 text-danger" />}
                        {insight.type === 'info' && <Info className="w-4 h-4 text-info" />}
                        <h4 className="font-medium">{insight.title}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                    {insight.action && (
                      <Button variant="outline" size="sm" onClick={insight.actionFn}>
                        {insight.action}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Painel de Decisões Inteligentes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Central de Decisões Financeiras
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Análise de Performance */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                Performance Este Mês
              </h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      financialData.netResult >= 0 ? 'bg-success' : 'bg-danger'
                    }`} />
                    <span className="text-sm font-medium">Resultado Mensal</span>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      financialData.netResult >= 0 ? 'text-success' : 'text-danger'
                    }`}>
                      {financialData.netResult >= 0 ? '+' : ''}R$ {financialData.netResult.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {financialData.netResult >= 0 ? 'Sobrou dinheiro' : 'Gastou mais que ganhou'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-info" />
                    <span className="text-sm font-medium">Taxa de Economia</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-info">
                      {financialData.monthlyIncome > 0 
                        ? ((financialData.netResult / financialData.monthlyIncome) * 100).toFixed(1)
                        : '0.0'
                      }%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Meta recomendada: 20%
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-warning" />
                    <span className="text-sm font-medium">Gasto por Dia</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-warning">
                      R$ {(financialData.monthlyExpenses / new Date().getDate()).toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Média diária atual
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sugestões Acionáveis */}
            <div className="space-y-4">
              <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                Ações Recomendadas
              </h4>
              
              <div className="space-y-3">
                {/* Sugestão baseada no resultado mensal */}
                {financialData.netResult < 0 && (
                  <div className="p-3 rounded-lg border border-danger/20 bg-danger/5">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 text-danger mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-danger">Urgente: Reduzir Gastos</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Você gastou R$ {Math.abs(financialData.netResult).toFixed(2)} a mais que ganhou
                        </p>
                        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs" 
                               onClick={() => setLocation('/transactions')}>
                          Analisar Gastos
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sugestão de economia */}
                {financialData.netResult >= 0 && financialData.netResult < financialData.monthlyIncome * 0.2 && (
                  <div className="p-3 rounded-lg border border-warning/20 bg-warning/5">
                    <div className="flex items-start gap-3">
                      <Target className="w-4 h-4 text-warning mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-warning">Potencial de Economia</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Tente economizar mais R$ {(financialData.monthlyIncome * 0.2 - financialData.netResult).toFixed(2)} para atingir 20%
                        </p>
                        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs"
                               onClick={() => setLocation('/planning')}>
                          Criar Meta
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sugestão para categoria mais cara */}
                {financialData.expenseCategories?.length > 0 && (
                  <div className="p-3 rounded-lg border border-info/20 bg-info/5">
                    <div className="flex items-start gap-3">
                      <PieChart className="w-4 h-4 text-info mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-info">Categoria com Maior Gasto</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {financialData.expenseCategories[0]?.name}: R$ {financialData.expenseCategories[0]?.value?.toFixed(2)}
                        </p>
                        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs"
                               onClick={() => setLocation('/transactions')}>
                          Ver Detalhes
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sugestão de investimento */}
                {financialData.netResult > financialData.monthlyIncome * 0.2 && (
                  <div className="p-3 rounded-lg border border-success/20 bg-success/5">
                    <div className="flex items-start gap-3">
                      <TrendingUp className="w-4 h-4 text-success mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-success">Excelente! Sobrou Dinheiro</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Considere investir R$ {(financialData.netResult * 0.8).toFixed(2)} desta sobra
                        </p>
                        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs"
                               onClick={() => setLocation('/planning')}>
                          Criar Meta de Investimento
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sugestão sobre contas pendentes */}
                {(financialData.pendingTransactions?.length > 0 || financialData.scheduledTransactions?.length > 0) && (
                  <div className="p-3 rounded-lg border border-warning/20 bg-warning/5">
                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-warning mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-warning">Contas Pendentes</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {(financialData.pendingTransactions?.length || 0) + (financialData.scheduledTransactions?.length || 0)} transação(ões) aguardando pagamento
                        </p>
                        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs"
                               onClick={() => setLocation('/bills')}>
                          Gerenciar Contas
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Distribuição de Gastos */}
      {financialData.expenseCategories?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Distribuição de Gastos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPieChart>
                <Pie
                  data={financialData.expenseCategories}
                  cx="50%" 
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  dataKey="value"
                  stroke="none"
                >
                  {financialData.expenseCategories.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`R$ ${value.toFixed(2)}`, "Valor"]}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {financialData.expenseCategories.slice(0, 4).map((category: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm">{category.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Botão flutuante de adicionar */}
      <div className="fixed bottom-20 right-4 z-50">
        <button 
          className="w-14 h-14 bg-success hover:bg-success/90 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-105"
          onClick={() => setShowQuickActions(true)}
          data-testid="add-transaction-fab"
        >
          <Plus className="w-6 h-6 text-black" />
        </button>
      </div>

      {/* Modal de Ações Rápidas */}
      <QuickActionsModal 
        isOpen={showQuickActions}
        onClose={() => {
          setShowQuickActions(false);
          refreshDashboard();
        }}
        defaultTab="despesa"
      />
    </div>
  );
}