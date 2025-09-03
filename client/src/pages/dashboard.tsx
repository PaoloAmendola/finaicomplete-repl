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
import QuickActionsModal from "@/components/modals/quick-actions-modal";

export default function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentInsight, setCurrentInsight] = useState(0);
  const [showQuickActions, setShowQuickActions] = useState(false);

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
            <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(160, 32, 240, 0.2)' }}>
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
        onClose={() => setShowQuickActions(false)}
        defaultTab="despesa"
      />

      {/* Barra de Navegação Inferior - conforme referência */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
        <div className="flex items-center justify-around py-2">
          <button 
            className="flex flex-col items-center py-2 px-4 text-primary"
            onClick={() => setLocation('/')}
          >
            <div className="w-6 h-6 mb-1">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
            <span className="text-xs font-medium">Início</span>
          </button>
          
          <button 
            className="flex flex-col items-center py-2 px-4 text-muted-foreground"
            onClick={() => setLocation('/transactions')}
          >
            <div className="w-6 h-6 mb-1">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M7 4V2C7 1.45 7.45 1 8 1H16C16.55 1 17 1.45 17 2V4H20C20.55 4 21 4.45 21 5S20.55 6 20 6H19V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V6H4C3.45 6 3 5.55 3 5S3.45 4 4 4H7ZM9 3V4H15V3H9ZM7 6V19H17V6H7Z"/>
              </svg>
            </div>
            <span className="text-xs">Transações</span>
          </button>
          
          <button 
            className="flex flex-col items-center py-2 px-4 text-muted-foreground"
            onClick={() => setLocation('/bills')}
          >
            <div className="w-6 h-6 mb-1">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
              </svg>
            </div>
            <span className="text-xs">Contas</span>
          </button>
          
          <button 
            className="flex flex-col items-center py-2 px-4 text-muted-foreground"
            onClick={() => setLocation('/fixed-costs')}
          >
            <div className="w-6 h-6 mb-1">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.22,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.22,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.68 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/>
              </svg>
            </div>
            <span className="text-xs">Ferramentas</span>
          </button>
          
          <button 
            className="flex flex-col items-center py-2 px-4 text-muted-foreground"
            onClick={() => setLocation('/planning')}
          >
            <div className="w-6 h-6 mb-1">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M16,6L18.29,8.29L13.41,13.17L9.41,9.17L2,16.59L3.41,18L9.41,12L13.41,16L19.71,9.71L22,12V6H16Z"/>
              </svg>
            </div>
            <span className="text-xs">Planos</span>
          </button>
        </div>
      </div>

    </div>
  );
}
