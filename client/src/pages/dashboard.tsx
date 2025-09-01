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
      {/* Header Principal - FIN.AI Complete */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary">FIN.AI Complete</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm">
            <AlertTriangle className="w-4 h-4" />
          </Button>
          <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
            <span className="text-black text-sm font-bold">PA</span>
          </div>
        </div>
      </div>

      {/* Saldo Disponível */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground mb-2">Saldo disponível</p>
        <div className="flex items-center gap-4">
          <span className="text-4xl font-bold text-success">R$ 0,00</span>
          <span className="text-success font-semibold flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            +12%
          </span>
        </div>
      </div>

      {/* Botões de Ação */}
      <div className="flex gap-3 mb-6">
        <Button 
          className="bg-success hover:bg-success/90 text-black font-semibold px-6"
          onClick={() => setLocation('/transactions')}
        >
          <Plus className="w-4 h-4 mr-2" />
          Adicionar
        </Button>
        <Button 
          className="text-white font-semibold px-6"
          style={{ backgroundColor: 'var(--info)' }}
          onClick={() => setLocation('/ai-chat')}
        >
          <Bot className="w-4 h-4 mr-2" />
          IA Chat
        </Button>
        <Button 
          className="text-black font-semibold px-6"
          style={{ backgroundColor: 'var(--warning)' }}
          onClick={() => setLocation('/planning')}
        >
          <Target className="w-4 h-4 mr-2" />
          Planejamento
        </Button>
      </div>

      {/* Cards Grid - 2x3 conforme referência */}
      <div className="grid grid-cols-2 gap-4">
        {/* RECEITAS MÊS */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-success/20 rounded-full flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">RECEITAS MÊS</p>
              <p className="text-2xl font-bold text-success">R$ 0,00</p>
              <p className="text-xs text-success">+5% vs anterior</p>
            </div>
          </div>
        </div>

        {/* DESPESAS MÊS */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-danger/20 rounded-full flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-danger" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">DESPESAS MÊS</p>
              <p className="text-2xl font-bold text-danger">R$ 0,00</p>
              <p className="text-xs text-warning">65% do orçamento</p>
            </div>
          </div>
        </div>

        {/* DÍVIDAS ATRASO */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-danger/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-danger" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">DÍVIDAS ATRASO</p>
              <p className="text-2xl font-bold text-danger">0 contas</p>
              <p className="text-xs text-muted-foreground">R$ 0,00</p>
            </div>
          </div>
        </div>

        {/* PARCELAS CARTÃO */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-warning/20 rounded-full flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-warning" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">PARCELAS CARTÃO</p>
              <p className="text-2xl font-bold text-warning">R$ 0,00</p>
              <p className="text-xs text-muted-foreground">Total parcelado</p>
            </div>
          </div>
        </div>

        {/* METAS ATIVAS */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8" style={{ backgroundColor: 'rgba(160, 32, 240, 0.2)' }} className="rounded-full flex items-center justify-center">
              <Target className="w-4 h-4" style={{ color: '#A020F0' }} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">METAS ATIVAS</p>
              <p className="text-2xl font-bold" style={{ color: '#A020F0' }}>0 metas</p>
              <p className="text-xs text-muted-foreground">0% progresso</p>
            </div>
          </div>
        </div>

        {/* PROJEÇÃO MÊS */}
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 123, 255, 0.2)' }}>
              <BarChart3 className="w-4 h-4" style={{ color: '#007BFF' }} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">PROJEÇÃO MÊS</p>
              <p className="text-2xl font-bold" style={{ color: '#007BFF' }}>R$ 0,00</p>
              <p className="text-xs text-muted-foreground">Sobra projetada</p>
            </div>
          </div>
        </div>
      </div>

      {/* Botão flutuante de adicionar (como na referência) */}
      <div className="fixed bottom-20 right-4">
        <button 
          className="w-14 h-14 bg-success rounded-full flex items-center justify-center shadow-lg"
          onClick={() => setLocation('/transactions')}
        >
          <Plus className="w-6 h-6 text-black" />
        </button>
      </div>

    </div>
  );
}
