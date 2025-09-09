import { useState, useMemo, useEffect } from "react";
import { 
  Calendar, AlertTriangle, Clock, CreditCard, CheckCircle2, 
  DollarSign, Filter, ChevronDown, ChevronUp, Eye, EyeOff,
  Banknote, Calculator, Edit, Trash2, Plus, Receipt,
  TrendingUp, TrendingDown, X, Check, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { mockBills } from "@/data/mock-data";
import { api } from "@/lib/api";
import { 
  calcularStatus, 
  calcularResumoGeral, 
  getStatusColor, 
  getStatusLabel, 
  getUrgencyColor, 
  formatDaysMessage,
  type BillStatusResult 
} from "@/utils/bill-status";

export default function Bills() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("todas");
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [showBalance, setShowBalance] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Carregar transações da API
  const loadTransactions = async () => {
    try {
      setIsLoadingData(true);
      const data = await api.getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Erro ao carregar transações:", error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar as transações.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    loadTransactions();
  }, []);

  // Calcular resumo geral
  const resumoGeral = useMemo(() => calcularResumoGeral(mockBills), []);

  // Separar transações por status
  const pendingTransactions = useMemo(() => {
    return transactions.filter((t: any) => 
      t.status === 'a_pagar' || t.isPending === true
    );
  }, [transactions]);

  const scheduledTransactions = useMemo(() => {
    return transactions.filter((t: any) => 
      t.status === 'agendado' || t.isScheduled === true
    );
  }, [transactions]);

  // Calcular bills com status
  const billsWithStatus = useMemo(() => {
    return mockBills.map(bill => ({
      ...bill,
      statusInfo: calcularStatus({
        dataVencimento: bill.dueDate,
        pago: bill.status === 'paid',
        valor: parseFloat(bill.amount),
        dataPagamento: bill.status === 'paid' ? bill.dueDate : null
      })
    }));
  }, []);

  // Filtrar bills por status
  const billsByStatus = useMemo(() => {
    return {
      todas: billsWithStatus,
      vencidas: billsWithStatus.filter(bill => bill.statusInfo.status === 'vencido'),
      hoje: billsWithStatus.filter(bill => bill.statusInfo.status === 'pendente'),
      programadas: billsWithStatus.filter(bill => bill.statusInfo.status === 'programado'),
      pagas: billsWithStatus.filter(bill => ['pago', 'em_dia'].includes(bill.statusInfo.status))
    };
  }, [billsWithStatus]);

  // Timeline para próximos 30 dias
  const timelineData = useMemo(() => {
    const hoje = new Date();
    const timeline: { [key: string]: any[] } = {};
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(hoje);
      date.setDate(date.getDate() + i);
      const dateKey = date.toISOString().split('T')[0];
      
      const billsForDay = billsWithStatus.filter(bill => {
        const billDate = new Date(bill.dueDate);
        return billDate.toISOString().split('T')[0] === dateKey && 
               !['pago', 'em_dia'].includes(bill.statusInfo.status);
      });
      
      if (billsForDay.length > 0) {
        timeline[dateKey] = billsForDay;
      }
    }
    
    return timeline;
  }, [billsWithStatus]);

  const handlePayBill = (bill: any) => {
    setSelectedBill(bill);
    setShowPayModal(true);
  };

  const handleMarkAsPaid = async (billData: any) => {
    setIsLoading(true);
    try {
      // Simular processamento de pagamento
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast({
        title: "Conta marcada como paga",
        description: `${selectedBill?.name || billData?.name} foi marcada como paga`
      });
      
      setShowPayModal(false);
      setSelectedBill(null);
    } catch (error) {
      toast({
        title: "Erro ao marcar conta como paga",
        description: "Não foi possível processar. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Pagar transação pendente
  const handlePayTransaction = async (transaction: any) => {
    setIsLoading(true);
    try {
      await api.payTransaction(transaction.id);
      
      toast({
        title: "Transação paga com sucesso",
        description: `${transaction.description} foi marcada como paga`
      });
      
      // Recarregar dados
      await loadTransactions();
    } catch (error) {
      console.error("Erro ao pagar transação:", error);
      toast({
        title: "Erro ao processar pagamento",
        description: "Não foi possível processar. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calcular juros e multas para transações vencidas
  const calcularJurosMulta = (transaction: any) => {
    const hoje = new Date();
    const dataVencimento = new Date(transaction.dueDate || transaction.date);
    const diasAtraso = Math.floor((hoje.getTime() - dataVencimento.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diasAtraso <= 0) return { juros: 0, multa: 0, diasAtraso: 0 };
    
    const valor = parseFloat(transaction.amount);
    const multa = valor * 0.02; // 2% de multa
    const juros = valor * 0.001 * diasAtraso; // 0.1% ao dia
    
    return { juros, multa, diasAtraso };
  };

  const toggleSection = (sectionKey: string) => {
    const newCollapsed = new Set(collapsedSections);
    if (newCollapsed.has(sectionKey)) {
      newCollapsed.delete(sectionKey);
    } else {
      newCollapsed.add(sectionKey);
    }
    setCollapsedSections(newCollapsed);
  };

  const getBillIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'utilities': return DollarSign;
      case 'cartão': return CreditCard;
      case 'financiamento': return Banknote;
      case 'moradia': return Calendar;
      case 'saúde': return CheckCircle2;
      default: return Receipt;
    }
  };

  const renderBillCard = (bill: any, showActions = true) => {
    const Icon = getBillIcon(bill.category);
    const statusColors = getStatusColor(bill.statusInfo.status);
    
    return (
      <Card key={bill.id} className={`${statusColors} border-l-4 modern-card transition-transform hover:scale-[1.02]`} data-testid={`bill-card-${bill.id}`}>
        <CardContent className="p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              {/* Icon mais compacto */}
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                bill.statusInfo.status === 'vencido' ? 'bg-danger/15 border border-danger/30' :
                bill.statusInfo.status === 'pendente' ? 'bg-warning/15 border border-warning/30' :
                bill.statusInfo.status === 'programado' ? 'bg-info/15 border border-info/30' : 'bg-success/15 border border-success/30'
              }`}>
                <Icon className={`w-5 h-5 ${
                  bill.statusInfo.status === 'vencido' ? 'text-danger' :
                  bill.statusInfo.status === 'pendente' ? 'text-warning' :
                  bill.statusInfo.status === 'programado' ? 'text-info' : 'text-success'
                }`} />
              </div>
              
              <div className="flex-1 min-w-0">
                {/* Header da conta */}
                <div className="flex items-center gap-2 mb-2">
                  <p className="font-semibold text-sm truncate">{bill.name}</p>
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5 h-5">
                    {getStatusLabel(bill.statusInfo.status)}
                  </Badge>
                </div>
                
                {/* Informações compactas por status */}
                {bill.statusInfo.status === 'vencido' && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Total com correção:</span>
                      <span className="font-bold text-danger text-base">R$ {bill.statusInfo.valorCorrigido.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-danger">{formatDaysMessage(bill.statusInfo.diasEmAtraso, bill.statusInfo.status)}</p>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <span>Juros: R$ {bill.statusInfo.juros.toFixed(2)}</span>
                      <span>Multa: R$ {bill.statusInfo.multa.toFixed(2)}</span>
                    </div>
                  </div>
                )}
                
                {bill.statusInfo.status === 'pendente' && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Valor:</span>
                      <span className="font-bold text-warning text-base">R$ {parseFloat(bill.amount).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-warning">{formatDaysMessage(bill.statusInfo.diasEmAtraso, bill.statusInfo.status)}</p>
                  </div>
                )}
                
                {bill.statusInfo.status === 'programado' && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Valor:</span>
                      <span className="font-bold text-info text-base">R$ {parseFloat(bill.amount).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Vence em {Math.ceil((new Date(bill.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias
                    </p>
                  </div>
                )}
                
                {['pago', 'em_dia'].includes(bill.statusInfo.status) && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Valor pago:</span>
                      <span className="font-bold text-success text-base">R$ {parseFloat(bill.amount).toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-success">
                      ✓ Pago em {new Date(bill.dueDate).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Ações compactas */}
            {showActions && (
              <div className="flex flex-col gap-1.5 ml-2">
                {bill.statusInfo.status === 'vencido' && (
                  <Button 
                    size="sm" 
                    variant="destructive"
                    className="text-xs h-7 px-2"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`pay-now-${bill.id}`}
                  >
                    PAGAR
                  </Button>
                )}
                
                {bill.statusInfo.status === 'pendente' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs h-7 px-2"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`mark-paid-${bill.id}`}
                  >
                    Pagar
                  </Button>
                )}
                
                {bill.statusInfo.status === 'programado' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs h-7 px-2"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`pay-early-${bill.id}`}
                  >
                    Antecipar
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="page-content space-y-6">
      {/* Header moderno */}
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Contas a Pagar</h1>
          <p className="text-sm text-muted-foreground mt-1">Controle inteligente de vencimentos e pagamentos</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-sm font-medium">
            {showBalance ? `${resumoGeral.contasPendentes} pendentes` : "•• pendentes"}
          </Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowBalance(!showBalance)}
            data-testid="toggle-balance-visibility"
          >
            {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="ml-2">{showBalance ? 'Ocultar' : 'Mostrar'}</span>
          </Button>
        </div>
      </div>

      {/* Dashboard Consolidado mais compacto */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-danger/20 bg-gradient-to-br from-danger/5 to-danger/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="w-5 h-5 text-danger" />
              Situação Financeira
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* KPIs principais */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Total Vencido</p>
                <p className="text-2xl font-bold text-danger" data-testid="total-overdue">
                  {showBalance ? `R$ ${resumoGeral.totalAtrasado.toFixed(2)}` : "R$ ••••••"}
                </p>
                <p className="text-sm text-muted-foreground">{resumoGeral.contasAtrasadas} contas em atraso</p>
              </div>
              
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Próximas</p>
                <p className="text-2xl font-bold text-warning" data-testid="total-future">
                  {showBalance ? `R$ ${resumoGeral.totalFuturo.toFixed(2)}` : "R$ ••••••"}
                </p>
                <p className="text-sm text-muted-foreground">{resumoGeral.contasFuturas} este mês</p>
              </div>
            </div>

            {/* Alerta de urgência */}
            {resumoGeral.contasAtrasadas > 0 && (
              <div className="flex items-center gap-2 p-3 bg-danger/15 border border-danger/30 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-danger" />
                <p className="text-sm font-medium text-danger">
                  Ação urgente: {resumoGeral.contasAtrasadas} conta{resumoGeral.contasAtrasadas > 1 ? 's' : ''} vencida{resumoGeral.contasAtrasadas > 1 ? 's' : ''}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card lateral para estatísticas rápidas */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Resumo Mensal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Total Geral</p>
              <p className="text-3xl font-bold text-foreground">
                {showBalance ? `R$ ${(resumoGeral.totalAtrasado + resumoGeral.totalFuturo).toFixed(2)}` : "R$ ••••••"}
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-success/10 rounded">
                <span className="text-sm">Pagas</span>
                <span className="font-semibold text-success text-sm">
                  3
                </span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-warning/10 rounded">
                <span className="text-sm">Pendentes</span>
                <span className="font-semibold text-warning text-sm">
                  {resumoGeral.contasPendentes}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-info/10 rounded">
                <span className="text-sm">Programadas</span>
                <span className="font-semibold text-info text-sm">
                  {resumoGeral.contasFuturas}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Seções de Transações Pendentes e Agendadas */}
      {!isLoadingData && (pendingTransactions.length > 0 || scheduledTransactions.length > 0) && (
        <div className="space-y-6 mb-8">
          {/* Transações A Pagar */}
          {pendingTransactions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-warning" />
                  Transações A Pagar ({pendingTransactions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingTransactions.map((transaction: any) => {
                    const jurosMulta = calcularJurosMulta(transaction);
                    const isOverdue = jurosMulta.diasAtraso > 0;
                    
                    return (
                      <div key={transaction.id} className={`p-4 rounded-lg border ${
                        isOverdue ? 'bg-danger/5 border-danger/20' : 'bg-muted/50 border-border'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-medium">{transaction.description}</h4>
                              <Badge variant="outline" className="text-xs">
                                {transaction.category}
                              </Badge>
                              {isOverdue && (
                                <Badge variant="destructive" className="text-xs">
                                  {jurosMulta.diasAtraso} dia(s) em atraso
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>Vencimento: {new Date(transaction.dueDate || transaction.date).toLocaleDateString('pt-BR')}</span>
                              <span>Valor original: R$ {parseFloat(transaction.amount).toFixed(2)}</span>
                              {isOverdue && (
                                <>
                                  <span className="text-danger">Juros: R$ {jurosMulta.juros.toFixed(2)}</span>
                                  <span className="text-danger">Multa: R$ {jurosMulta.multa.toFixed(2)}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right mr-4">
                              <p className="text-lg font-bold">
                                R$ {(parseFloat(transaction.amount) + jurosMulta.juros + jurosMulta.multa).toFixed(2)}
                              </p>
                              {isOverdue && (
                                <p className="text-xs text-danger">Total com correção</p>
                              )}
                            </div>
                            <Button
                              size="sm"
                              variant={isOverdue ? "destructive" : "default"}
                              onClick={() => handlePayTransaction(transaction)}
                              disabled={isLoading}
                              data-testid={`pay-transaction-${transaction.id}`}
                            >
                              {isLoading ? "..." : "Pagar"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transações Agendadas */}
          {scheduledTransactions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-info" />
                  Transações Agendadas ({scheduledTransactions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scheduledTransactions.map((transaction: any) => {
                    const dataVencimento = new Date(transaction.dueDate || transaction.date);
                    const diasRestantes = Math.ceil((dataVencimento.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div key={transaction.id} className="p-4 rounded-lg border bg-info/5 border-info/20">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-medium">{transaction.description}</h4>
                              <Badge variant="outline" className="text-xs">
                                {transaction.category}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {diasRestantes > 0 ? `${diasRestantes} dias restantes` : 'Vence hoje'}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>Data programada: {dataVencimento.toLocaleDateString('pt-BR')}</span>
                              <span>Método: {transaction.paymentMethod || transaction.forma_pagamento}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right mr-4">
                              <p className="text-lg font-bold text-info">
                                R$ {parseFloat(transaction.amount).toFixed(2)}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePayTransaction(transaction)}
                              disabled={isLoading}
                              data-testid={`pay-scheduled-${transaction.id}`}
                            >
                              {isLoading ? "..." : "Pagar Agora"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Tabs de navegação */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="todas">Todas</TabsTrigger>
          <TabsTrigger value="vencidas">Vencidas</TabsTrigger>
          <TabsTrigger value="hoje">Hoje</TabsTrigger>
          <TabsTrigger value="programadas">Programadas</TabsTrigger>
          <TabsTrigger value="pagas">Pagas</TabsTrigger>
        </TabsList>

        <TabsContent value="todas" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Todas as Contas</h3>
            <Badge>{billsByStatus.todas.length} contas</Badge>
          </div>
          {billsByStatus.todas.map(bill => renderBillCard(bill))}
        </TabsContent>

        <TabsContent value="vencidas" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-danger">Contas Vencidas</h3>
            <Badge variant="destructive">{billsByStatus.vencidas.length} em atraso</Badge>
          </div>
          {billsByStatus.vencidas.map(bill => renderBillCard(bill))}
        </TabsContent>

        <TabsContent value="hoje" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-warning">Vencendo Hoje</h3>
            <Badge variant="outline">{billsByStatus.hoje.length} conta(s)</Badge>
          </div>
          {billsByStatus.hoje.map(bill => renderBillCard(bill))}
        </TabsContent>

        <TabsContent value="programadas" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-info">Programadas</h3>
            <Badge variant="outline">{billsByStatus.programadas.length} futuras</Badge>
          </div>
          {billsByStatus.programadas.map(bill => renderBillCard(bill))}
        </TabsContent>

        <TabsContent value="pagas" className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-success">Contas Pagas</h3>
            <Badge variant="outline">{billsByStatus.pagas.length} quitadas</Badge>
          </div>
          {billsByStatus.pagas.map(bill => renderBillCard(bill, false))}
        </TabsContent>
      </Tabs>

      {/* Timeline de próximas contas */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Timeline dos Próximos 30 Dias</span>
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleSection('timeline')}
              data-testid="toggle-timeline"
            >
              {collapsedSections.has('timeline') ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        
        {!collapsedSections.has('timeline') && (
          <CardContent>
            <div className="space-y-4">
              {Object.entries(timelineData).length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Nenhuma conta vencendo nos próximos 30 dias!
                  </p>
                </div>
              ) : (
                Object.entries(timelineData).map(([date, bills]) => (
                  <div key={date} className="border-l-2 border-muted-foreground/20 pl-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">
                        {new Date(date).toLocaleDateString('pt-BR', { 
                          weekday: 'short', 
                          day: 'numeric', 
                          month: 'short' 
                        })}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {bills.length} conta{bills.length > 1 ? 's' : ''}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {bills.map(bill => renderBillCard(bill, false))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Modal de pagamento */}
      <Dialog open={showPayModal} onOpenChange={setShowPayModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Pagamento</DialogTitle>
            <DialogDescription>
              Marcar como paga: {selectedBill?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Valor Pago</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0,00"
                defaultValue={selectedBill?.amount}
                data-testid="payment-amount"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="payment-date">Data do Pagamento</Label>
              <Input
                id="payment-date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                data-testid="payment-date"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-method">Forma de Pagamento</Label>
              <Select>
                <SelectTrigger data-testid="payment-method">
                  <SelectValue placeholder="Selecione a forma de pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="ted">TED</SelectItem>
                  <SelectItem value="debito">Débito Automático</SelectItem>
                  <SelectItem value="cartao">Cartão de Crédito</SelectItem>
                  <SelectItem value="dinheiro">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Adicione uma observação sobre este pagamento..."
                data-testid="payment-notes"
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setShowPayModal(false)}
                data-testid="cancel-payment"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleMarkAsPaid}
                data-testid="confirm-payment"
              >
                Confirmar Pagamento
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}