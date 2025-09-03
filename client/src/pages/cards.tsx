import { useState, useMemo } from "react";
import { 
  CreditCard, ShoppingBag, Utensils, Calendar, Clock, Plus, Eye, EyeOff,
  ChevronDown, ChevronUp, Calculator, Edit, CheckCircle2, X, TrendingUp,
  AlertTriangle, Calendar as CalendarIcon, Filter, ArrowRight, Receipt,
  DollarSign, Smartphone, Car, Home, Zap, Play, ShoppingCart, Star,
  Wallet, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { mockCartoes, mockComprasParceladas } from "@/data/mock-data";
import { 
  calcularStatusParcela, 
  calcularLimiteInfo, 
  calcularResumoCompra,
  calcularProjecaoFaturas,
  gerarFaturaMes,
  getStatusParcelaIcon,
  calcularValorTotalParcela,
  marcarParcelaComoPaga,
  calcularDiasParaVencer,
  type Cartao,
  type CompraParcelada,
  type Parcela
} from "@/utils/installment-calculations";

export default function Cards() {
  const { toast } = useToast();
  const [showValues, setShowValues] = useState(true);
  const [expandedPurchases, setExpandedPurchases] = useState<Set<string>>(new Set());
  const [selectedCard, setSelectedCard] = useState<string>(mockCartoes[0].id);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedParcela, setSelectedParcela] = useState<any>(null);
  const [selectedCompra, setSelectedCompra] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedParcelas, setSelectedParcelas] = useState<Set<string>>(new Set());
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  // Calcular totais de cartões
  const totaisGerais = useMemo(() => {
    const totalSaldoDevedor = mockCartoes.reduce((acc, cartao) => acc + cartao.saldo_devedor, 0);
    const totalLimiteDisponivel = mockCartoes.reduce((acc, cartao) => acc + cartao.limite_disponivel, 0);
    const totalLimiteTotal = mockCartoes.reduce((acc, cartao) => acc + cartao.limite_total, 0);
    
    return {
      totalSaldoDevedor,
      totalLimiteDisponivel,
      totalLimiteTotal,
      percentualUsado: ((totalLimiteTotal - totalLimiteDisponivel) / totalLimiteTotal) * 100
    };
  }, []);

  // Calcular compras por cartão
  const comprasPorCartao = useMemo(() => {
    return mockComprasParceladas.reduce((acc, compra) => {
      if (!acc[compra.cartao_id]) {
        acc[compra.cartao_id] = [];
      }
      acc[compra.cartao_id].push(compra);
      return acc;
    }, {} as Record<string, CompraParcelada[]>);
  }, []);

  // Calcular projeções para cartão selecionado
  const projecoesFaturas = useMemo(() => {
    return calcularProjecaoFaturas(mockComprasParceladas, selectedCard, 3);
  }, [selectedCard]);

  // Calcular parcelas vencidas globalmente
  const parcelasVencidas = useMemo(() => {
    const hoje = new Date();
    return mockComprasParceladas.flatMap(compra => 
      compra.parcelas.filter(parcela => {
        const status = calcularStatusParcela(parcela);
        return status.status === 'vencida';
      })
    );
  }, []);

  // Funções utilitárias
  const getCartaoInfo = (cartaoId: string): Cartao | undefined => {
    return mockCartoes.find(c => c.id === cartaoId);
  };

  const getCategoryIcon = (categoria: string) => {
    const icons: { [key: string]: any } = {
      'Tecnologia': Smartphone,
      'Vestuário': ShoppingBag,
      'Casa': Home,
      'Eletrônicos': Zap,
      'Alimentação': Utensils,
      'Transporte': Car,
      'Entretenimento': Play
    };
    return icons[categoria] || ShoppingCart;
  };

  const togglePurchaseExpansion = (compraId: string) => {
    const newExpanded = new Set(expandedPurchases);
    if (newExpanded.has(compraId)) {
      newExpanded.delete(compraId);
    } else {
      newExpanded.add(compraId);
    }
    setExpandedPurchases(newExpanded);
  };

  const handleMarcarParcela = (compra: CompraParcelada, parcela: Parcela) => {
    setSelectedCompra(compra);
    setSelectedParcela(parcela);
    setShowPayModal(true);
  };

  const handlePagarParcela = () => {
    toast({
      title: "Parcela marcada como paga",
      description: `${selectedCompra?.descricao} - Parcela ${selectedParcela?.numero_parcela}/${selectedCompra?.numero_parcelas}`,
    });
    setShowPayModal(false);
    setSelectedParcela(null);
    setSelectedCompra(null);
  };

  const handleBatchAction = (action: string) => {
    toast({
      title: `Ação em lote: ${action}`,
      description: `${selectedParcelas.size} parcelas selecionadas`,
    });
    setSelectedParcelas(new Set());
  };

  return (
    <div className="page-content space-y-6">
      {/* Header moderno com melhor hierarquia */}
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cartões de Crédito</h1>
          <p className="text-sm text-muted-foreground mt-1">Controle inteligente de gastos e parcelamentos</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Devedor</p>
            <p className="text-lg font-bold text-danger">
              {showValues ? `R$ ${totaisGerais.totalSaldoDevedor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowValues(!showValues)}
            data-testid="toggle-values-visibility"
          >
            {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="ml-2">{showValues ? 'Ocultar' : 'Mostrar'}</span>
          </Button>
        </div>
      </div>

      {/* Dashboard Consolidado - Design moderno */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="w-5 h-5 text-primary" />
              Resumo Financeiro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6 mb-4">
              <div className="financial-card bg-danger/15 border-danger/30">
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <CreditCard className="financial-card-icon text-danger" />
                    <span>Saldo Devedor</span>
                  </div>
                  <div className="financial-card-value-negative" data-testid="total-debt">
                    {showValues ? `R$ ${totaisGerais.totalSaldoDevedor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Em {mockCartoes.length} cartões</p>
              </div>
              
              <div className="financial-card bg-success/15 border-success/30">
                <div className="financial-card-header">
                  <div className="financial-card-title">
                    <Wallet className="financial-card-icon text-success" />
                    <span>Limite Disponível</span>
                  </div>
                  <div className="financial-card-value-positive" data-testid="available-limit">
                    {showValues ? `R$ ${totaisGerais.totalLimiteDisponivel.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Total: {showValues ? `R$ ${totaisGerais.totalLimiteTotal.toLocaleString('pt-BR')}` : "R$ ••••••"}
                </p>
              </div>
            </div>
          
            {/* Barra de uso de limite moderna */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Uso total dos limites</span>
                <span className={`font-medium ${
                  totaisGerais.percentualUsado >= 85 ? 'text-danger' : 
                  totaisGerais.percentualUsado >= 70 ? 'text-warning' : 'text-success'
                }`}>
                  {totaisGerais.percentualUsado.toFixed(1)}%
                </span>
              </div>
              <Progress 
                value={totaisGerais.percentualUsado} 
                className="h-2"
              />
              <p className="text-xs text-muted-foreground">
                {totaisGerais.percentualUsado >= 85 ? 'Uso crítico - considere reduzir gastos' :
                 totaisGerais.percentualUsado >= 70 ? 'Uso alto - monitore de perto' :
                 'Uso saudável dos limites'}
              </p>
            </div>

            {parcelasVencidas.length > 0 && (
              <div className="mt-4 bg-danger/10 border border-danger/20 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-danger" />
                  <p className="text-sm text-danger font-medium">
                    {parcelasVencidas.length} parcela(s) vencida(s) - Total: R$ {parcelasVencidas.reduce((acc, p) => acc + calcularValorTotalParcela(p), 0).toFixed(2)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Card lateral para estatísticas rápidas */}
        <Card className="financial-card">
          <CardContent>
            <div className="financial-card-header">
              <div className="financial-card-title">
                <Target className="financial-card-icon text-info" />
                <span>Status Rápido</span>
              </div>
              <div className="financial-card-value-info">
                {mockCartoes.length} cartões
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-success/10 rounded">
                <span className="text-sm">Limite Total</span>
                <span className="font-semibold text-success text-sm">
                  {showValues ? `R$ ${totaisGerais.totalLimiteTotal.toLocaleString('pt-BR')}` : "R$ ••••••"}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-2 bg-warning/10 rounded">
                <span className="text-sm">Em Uso</span>
                <span className="font-semibold text-warning text-sm">
                    {totaisGerais.percentualUsado.toFixed(1)}%
                  </span>
                </div>
                
                {parcelasVencidas.length > 0 && (
                  <div className="flex items-center justify-between p-2 bg-danger/10 rounded">
                    <span className="text-sm">Vencidas</span>
                    <span className="font-semibold text-danger text-sm">
                      {parcelasVencidas.length}
                    </span>
                  </div>
                )}
              </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs principais */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Cartões</TabsTrigger>
          <TabsTrigger value="purchases">Compras</TabsTrigger>
          <TabsTrigger value="invoice">Fatura</TabsTrigger>
          <TabsTrigger value="calendar">Calendário</TabsTrigger>
        </TabsList>

        {/* Tab Overview - Cartões visuais */}
        <TabsContent value="overview" className="space-y-4">
          <div className="space-y-4">
            {mockCartoes.map((cartao) => {
              const limiteInfo = calcularLimiteInfo(cartao);
              const comprasDoCartao = comprasPorCartao[cartao.id] || [];
              const totalParcelado = comprasDoCartao.reduce((acc, compra) => 
                acc + compra.parcelas.filter(p => p.status !== 'paga').reduce((sum, p) => sum + p.valor_parcela, 0), 0
              );
              
              return (
                <Card 
                  key={cartao.id} 
                  className={`overflow-hidden ${selectedCard === cartao.id ? 'ring-2 ring-primary' : ''}`}
                  data-testid={`card-${cartao.id}`}
                >
                  {/* Cartão visual estilo real */}
                  <div className={`h-40 bg-gradient-to-br ${cartao.cor_gradiente} relative p-6 text-white`}>
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm opacity-90">{cartao.banco}</p>
                          <p className="text-lg font-bold">{cartao.nome}</p>
                        </div>
                        <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center">
                          <CreditCard className="w-4 h-4" />
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-xs opacity-75">•••• •••• •••• {cartao.ultimos_digitos}</p>
                          <p className="text-sm mt-1">
                            {showValues ? `R$ ${cartao.saldo_devedor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs opacity-75">Vence em</p>
                          <p className="text-sm font-medium">{cartao.proxima_fatura.dias_para_vencer} dias</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-4">
                    {/* Informações do limite */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Limite Disponível</span>
                        <span className="font-semibold text-success">
                          {showValues ? `R$ ${limiteInfo.limiteDisponivel.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{showValues ? `R$ ${(cartao.limite_total - cartao.limite_disponivel).toLocaleString('pt-BR')}` : "R$ •••••"}</span>
                          <span>{showValues ? `R$ ${cartao.limite_total.toLocaleString('pt-BR')}` : "R$ •••••"}</span>
                        </div>
                        <Progress 
                          value={limiteInfo.percentualUsado} 
                          className={`h-2`}
                        />
                        <p className="text-xs text-center text-muted-foreground">
                          {limiteInfo.percentualUsado.toFixed(1)}% usado
                        </p>
                      </div>

                      {/* Dashboard saldo devedor */}
                      <Separator />
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Saldo Devedor Detalhado</h4>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center p-2 bg-info/10 rounded">
                            <p className="text-muted-foreground">Total Parcelado</p>
                            <p className="font-bold text-info">
                              {showValues ? `R$ ${totalParcelado.toFixed(2)}` : "R$ •••"}
                            </p>
                          </div>
                          <div className="text-center p-2 bg-warning/10 rounded">
                            <p className="text-muted-foreground">Fatura Atual</p>
                            <p className="font-bold text-warning">
                              {showValues ? `R$ ${cartao.proxima_fatura.valor.toFixed(2)}` : "R$ •••"}
                            </p>
                          </div>
                          <div className="text-center p-2 bg-danger/10 rounded">
                            <p className="text-muted-foreground">Em Atraso</p>
                            <p className="font-bold text-danger">R$ 0,00</p>
                          </div>
                        </div>
                      </div>

                      {/* Projeção próximos meses */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Projeção Próximos Meses</h4>
                        <div className="space-y-1">
                          {calcularProjecaoFaturas(mockComprasParceladas, cartao.id, 3).map((proj, index) => (
                            <div key={index} className="flex justify-between text-xs">
                              <span className="text-muted-foreground">{proj.mes}</span>
                              <span className="font-medium">
                                {showValues ? `R$ ${proj.valor.toFixed(2)}` : "R$ •••"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          setSelectedCard(cartao.id);
                          setActiveTab('purchases');
                        }}
                        data-testid={`view-purchases-${cartao.id}`}
                      >
                        Ver Compras Parceladas
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab Compras Parceladas */}
        <TabsContent value="purchases" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Compras Parceladas</h3>
              <Select value={selectedCard} onValueChange={setSelectedCard}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockCartoes.map(cartao => (
                    <SelectItem key={cartao.id} value={cartao.id}>
                      {cartao.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Nova Compra
            </Button>
          </div>

          <div className="space-y-4">
            {(comprasPorCartao[selectedCard] || []).map((compra) => {
              const resumo = calcularResumoCompra(compra);
              const isExpanded = expandedPurchases.has(compra.id);
              const Icon = getCategoryIcon(compra.categoria);
              
              return (
                <Card key={compra.id} className="border-l-4 border-l-primary" data-testid={`purchase-${compra.id}`}>
                  <CardContent className="p-4">
                    {/* Header da compra (sempre visível) */}
                    <div 
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => togglePurchaseExpansion(compra.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{compra.descricao}</p>
                          <p className="text-sm text-muted-foreground">
                            {showValues ? `R$ ${compra.valor_total.toFixed(2)} em ${compra.numero_parcelas}x` : "R$ ••••• em ••x"}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge variant={resumo.temAtraso ? "destructive" : "default"}>
                            {resumo.statusGeral}
                          </Badge>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Pagas: {resumo.totalPagas}/{compra.numero_parcelas}
                        </p>
                      </div>
                    </div>

                    {/* Progress da compra */}
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-success">
                          Pago: {showValues ? `R$ ${resumo.valorPago.toFixed(2)}` : "R$ ••••"}
                        </span>
                        <span className="text-warning">
                          Restante: {showValues ? `R$ ${resumo.valorRestante.toFixed(2)}` : "R$ ••••"}
                        </span>
                      </div>
                      <Progress value={(resumo.totalPagas / compra.numero_parcelas) * 100} className="h-2" />
                    </div>

                    {/* Parcelas individuais (expandível) */}
                    {isExpanded && (
                      <div className="mt-4 space-y-2">
                        <Separator />
                        <h4 className="font-medium text-sm">Parcelas Individuais</h4>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {compra.parcelas.map((parcela) => {
                            const statusInfo = calcularStatusParcela(parcela);
                            const diasParaVencer = calcularDiasParaVencer(new Date(parcela.data_vencimento));
                            const valorTotal = calcularValorTotalParcela(statusInfo);
                            
                            return (
                              <div 
                                key={parcela.numero_parcela} 
                                className="flex items-center justify-between p-2 border rounded-lg"
                                data-testid={`installment-${compra.id}-${parcela.numero_parcela}`}
                              >
                                <div className="flex items-center space-x-3">
                                  <span className="text-lg">{getStatusParcelaIcon(statusInfo.status)}</span>
                                  <div>
                                    <p className="text-sm font-medium">
                                      Parcela {parcela.numero_parcela}/{compra.numero_parcelas}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {statusInfo.status === 'paga' 
                                        ? `Paga em ${new Date(parcela.paid_at!).toLocaleDateString('pt-BR')}`
                                        : statusInfo.status === 'vencida' 
                                        ? `${statusInfo.dias_em_atraso} dias em atraso`
                                        : diasParaVencer === 0 
                                        ? 'Vence hoje'
                                        : diasParaVencer === 1 
                                        ? 'Vence amanhã'
                                        : diasParaVencer > 0 
                                        ? `Vence em ${diasParaVencer} dias`
                                        : `Vence em ${new Date(parcela.data_vencimento).toLocaleDateString('pt-BR')}`
                                      }
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="text-right">
                                  <p className="font-semibold">
                                    {showValues ? `R$ ${valorTotal.toFixed(2)}` : "R$ ••••"}
                                  </p>
                                  {statusInfo.status === 'vencida' && statusInfo.valor_com_juros && (
                                    <p className="text-xs text-danger">
                                      +R$ {(statusInfo.valor_com_juros - parcela.valor_parcela + (statusInfo.valor_multa || 0)).toFixed(2)} juros/multa
                                    </p>
                                  )}
                                  {statusInfo.status !== 'paga' && (
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="mt-1"
                                      onClick={() => handleMarcarParcela(compra, statusInfo)}
                                      data-testid={`pay-installment-${compra.id}-${parcela.numero_parcela}`}
                                    >
                                      Pagar
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab Fatura */}
        <TabsContent value="invoice" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fatura Atual - Novembro/2024</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-6 bg-primary/10 rounded-lg">
                  <p className="text-3xl font-bold text-primary">
                    {showValues ? "R$ 1.247,30" : "R$ ••••••"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Vencimento: 20/11/2024 (8 dias)
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Parcelas da Fatura</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between p-2 border rounded">
                      <span className="text-sm">Notebook Dell - Parcela 10/12</span>
                      <span className="font-medium">R$ 212,00</span>
                    </div>
                    <div className="flex justify-between p-2 border rounded">
                      <span className="text-sm">Tênis Nike - Parcela 1/4</span>
                      <span className="font-medium">R$ 159,00</span>
                    </div>
                    <div className="flex justify-between p-2 border rounded">
                      <span className="text-sm">iPhone 15 - Parcela 2/6</span>
                      <span className="font-medium">R$ 450,00</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>R$ 1.200,00</span>
                  </div>
                  <div className="flex justify-between text-danger">
                    <span>Juros por atraso:</span>
                    <span>R$ 23,50</span>
                  </div>
                  <div className="flex justify-between text-danger">
                    <span>Multa:</span>
                    <span>R$ 23,80</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL:</span>
                    <span className="text-primary">R$ 1.247,30</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button className="w-full">
                    <Receipt className="w-4 h-4 mr-2" />
                    Marcar Fatura Como Paga
                  </Button>
                  <Button variant="outline" className="w-full">
                    Pagar Parcelas Selecionadas
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Calendário */}
        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5" />
                <span>Calendário de Parcelas</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Novembro 2024</h4>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">Anterior</Button>
                    <Button variant="outline" size="sm">Próximo</Button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-xs">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                    <div key={day} className="font-medium p-2">{day}</div>
                  ))}
                  
                  {Array.from({ length: 30 }, (_, i) => {
                    const day = i + 1;
                    const hasPayment = [10, 15, 20, 25].includes(day);
                    const isOverdue = [10].includes(day);
                    
                    return (
                      <div 
                        key={day} 
                        className={`p-2 rounded ${
                          hasPayment 
                            ? isOverdue 
                              ? 'bg-danger/20 text-danger border border-danger' 
                              : 'bg-warning/20 text-warning border border-warning'
                            : 'border'
                        }`}
                      >
                        <div className="font-medium">{day}</div>
                        {hasPayment && (
                          <div className="text-xs mt-1">
                            R$ {isOverdue ? '212' : day === 15 ? '450' : day === 20 ? '180' : '150'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center space-x-4 text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-danger/20 border border-danger rounded"></div>
                    <span>Vencida</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-warning/20 border border-warning rounded"></div>
                    <span>A vencer</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-success/20 border border-success rounded"></div>
                    <span>Paga</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Ações em Lote</h4>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBatchAction('Pagar todas do mês')}
                    >
                      Pagar Todas do Mês
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleBatchAction('Antecipar selecionadas')}
                    >
                      Antecipar Selecionadas
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal "Marcar Parcela Como Paga" */}
      <Dialog open={showPayModal} onOpenChange={setShowPayModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Marcar Parcela Como Paga</DialogTitle>
            <DialogDescription>
              Registre o pagamento desta parcela do cartão de crédito.
            </DialogDescription>
          </DialogHeader>
          
          {selectedParcela && selectedCompra && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Compra</Label>
                <p className="text-sm text-muted-foreground">
                  {selectedCompra.descricao} (Parcela {selectedParcela.numero_parcela}/{selectedCompra.numero_parcelas})
                </p>
              </div>

              <div className="space-y-2">
                <Label>Valores</Label>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Valor original:</span>
                    <span>R$ {selectedParcela.valor_parcela.toFixed(2)}</span>
                  </div>
                  {selectedParcela.valor_com_juros && selectedParcela.valor_com_juros > selectedParcela.valor_parcela && (
                    <div className="flex justify-between text-danger">
                      <span>Juros (se vencida):</span>
                      <span>R$ {(selectedParcela.valor_com_juros - selectedParcela.valor_parcela).toFixed(2)}</span>
                    </div>
                  )}
                  {selectedParcela.valor_multa && selectedParcela.valor_multa > 0 && (
                    <div className="flex justify-between text-danger">
                      <span>Multa (se vencida):</span>
                      <span>R$ {selectedParcela.valor_multa.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span>R$ {calcularValorTotalParcela(selectedParcela).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-date">Data do Pagamento</Label>
                <Input 
                  id="payment-date"
                  type="date" 
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="observations">Observações (opcional)</Label>
                <Textarea 
                  id="observations"
                  placeholder="Digite observações sobre o pagamento..."
                  rows={3}
                />
              </div>

              <div className="flex space-x-2">
                <Button onClick={handlePagarParcela} className="flex-1">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Confirmar Pagamento
                </Button>
                <Button variant="outline" onClick={() => setShowPayModal(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}