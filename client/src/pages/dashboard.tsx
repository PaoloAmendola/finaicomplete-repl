import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Plus,
  Eye,
  EyeOff,
  DollarSign,
  CreditCard,
  PiggyBank,
  Target,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import QuickActionsModal from "@/components/modals/quick-actions-modal";
import { api } from "@/lib/api";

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

  // Função para recarregar dados (será chamada após criar transação)
  const refreshDashboard = () => {
    loadDashboardData();
  };

  // Usar dados carregados ou fallback para valores iniciais
  const financialData = dashboardData || {
    currentBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    netResult: 0,
    transactions: [],
    bills: [],
    goals: [],
    cards: []
  };

  const { currentBalance, monthlyIncome, monthlyExpenses, netResult } = financialData;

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
          <span className="text-4xl font-bold text-success">
            R$ {currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-success font-semibold flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            +12%
          </span>
        </div>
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
              <p className="text-2xl font-bold text-success">
                R$ {monthlyIncome.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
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
              <p className="text-2xl font-bold text-danger">
                R$ {monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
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
              <DollarSign className="w-4 h-4" style={{ color: '#007BFF' }} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-1">PROJEÇÃO MÊS</p>
              <p className="text-2xl font-bold" style={{ color: '#007BFF' }}>
                R$ {netResult.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground">Sobra projetada</p>
            </div>
          </div>
        </div>
      </div>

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
          // Recarregar dados após fechar modal (caso algo tenha sido salvo)
          refreshDashboard();
        }}
        defaultTab="despesa"
      />
    </div>
  );
}