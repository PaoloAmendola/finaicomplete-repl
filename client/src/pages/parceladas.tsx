import { useState, useMemo, useEffect } from "react";
import { 
  Calendar, Filter, TrendingUp, Clock, AlertTriangle, DollarSign, Eye, EyeOff,
  ChevronDown, ChevronUp, Download, CheckCircle2, CreditCard, Upload, 
  FileImage, FileText, X, Check, Zap, Settings, BarChart3, Target,
  Smartphone, ShoppingBag, Home, Zap as ElectronicsIcon, Utensils, Car, Play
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
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { mockCartoes, mockComprasParceladas } from "@/data/mock-data";
import { api } from "@/lib/api";
import { 
  calcularStatusParcela, 
  calcularResumoCompra,
  getStatusParcelaIcon,
  calcularValorTotalParcela,
  calcularDiasParaVencer,
  type CompraParcelada,
  type Parcela,
  type Cartao
} from "@/utils/installment-calculations";

export default function Parceladas() {
  const { toast } = useToast();
  const [showValues, setShowValues] = useState(true);
  const [expandedPurchases, setExpandedPurchases] = useState<Set<string>>(new Set());
  const [filterCard, setFilterCard] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [viewMode, setViewMode] = useState<string>("list");
  const [sortBy, setSortBy] = useState<string>("date");
  const [showQuitModal, setShowQuitModal] = useState(false);
  const [selectedQuitCompra, setSelectedQuitCompra] = useState<CompraParcelada | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResults, setOcrResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(false);
  const [installments, setInstallments] = useState<any[]>([]);

  // Carregar parcelas da API
  const loadInstallments = async () => {
    try {
      const data = await api.getInstallments();
      setInstallments(data);
    } catch (error) {
      console.error("Erro ao carregar parcelas:", error);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    loadInstallments();
  }, []);

  // Pagar parcela individual
  const handlePayInstallment = async (installmentId: string, parcelaNumero: number, compraDescricao: string) => {
    setIsLoading(true);
    try {
      await api.payInstallment(installmentId);
      
      toast({
        title: "Parcela paga com sucesso",
        description: `Parcela ${parcelaNumero} de "${compraDescricao}" foi marcada como paga`
      });
      
      // Recarregar dados
      await loadInstallments();
    } catch (error) {
      console.error("Erro ao pagar parcela:", error);
      toast({
        title: "Erro ao processar pagamento",
        description: "Não foi possível processar o pagamento. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calcular totais consolidados
  const totaisConsolidados = useMemo(() => {
    let totalParceladoAtivo = 0;
    let parcelasPagas = 0;
    let saldoRestante = 0;
    let totalParcelasRestantes = 0;
    let totalParcelas = 0;
    let somaTempoRestante = 0;
    let comprasAtivas = 0;

    const parcelasVencidas: Parcela[] = [];
    const parcelasProximas: Parcela[] = [];
    const parcelasFuturas: Parcela[] = [];
    
    mockComprasParceladas.forEach(compra => {
      const resumo = calcularResumoCompra(compra);
      totalParceladoAtivo += compra.valor_total;
      parcelasPagas += resumo.valorPago;
      saldoRestante += resumo.valorRestante;
      
      if (resumo.parcelasRestantes > 0) {
        comprasAtivas++;
        somaTempoRestante += resumo.parcelasRestantes;
      }
      
      totalParcelasRestantes += resumo.parcelasRestantes;
      totalParcelas += compra.numero_parcelas;
      
      // Classificar parcelas por status
      compra.parcelas.forEach(parcela => {
        const statusInfo = calcularStatusParcela(parcela);
        const diasParaVencer = calcularDiasParaVencer(new Date(parcela.data_vencimento));
        
        if (statusInfo.status === 'vencida') {
          parcelasVencidas.push(statusInfo);
        } else if (statusInfo.status === 'pendente' || diasParaVencer <= 7) {
          parcelasProximas.push(statusInfo);
        } else if (statusInfo.status === 'programada') {
          parcelasFuturas.push(statusInfo);
        }
      });
    });
    
    const tempoMedioRestante = comprasAtivas > 0 ? Math.round(somaTempoRestante / comprasAtivas) : 0;
    const percentualPago = totalParceladoAtivo > 0 ? (parcelasPagas / totalParceladoAtivo) * 100 : 0;
    
    return {
      totalParceladoAtivo,
      parcelasPagas,
      saldoRestante,
      percentualPago,
      tempoMedioRestante,
      resumoPorStatus: {
        emDia: parcelasFuturas.length,
        proximas: parcelasProximas.length,
        atrasadas: parcelasVencidas.length,
        valorAtrasado: parcelasVencidas.reduce((acc, p) => acc + calcularValorTotalParcela(p), 0),
        valorProximo: parcelasProximas.reduce((acc, p) => acc + p.valor_parcela, 0),
        valorFuturo: parcelasFuturas.reduce((acc, p) => acc + p.valor_parcela, 0)
      }
    };
  }, []);

  // Filtrar e ordenar compras
  const comprasFiltradas = useMemo(() => {
    let filtered = [...mockComprasParceladas];
    
    // Filtro por cartão
    if (filterCard !== "all") {
      filtered = filtered.filter(compra => compra.cartao_id === filterCard);
    }
    
    // Filtro por status
    if (filterStatus !== "all") {
      filtered = filtered.filter(compra => {
        const resumo = calcularResumoCompra(compra);
        switch (filterStatus) {
          case "em-dia": return !resumo.temAtraso;
          case "atrasado": return resumo.temAtraso;
          case "quitado": return resumo.parcelasRestantes === 0;
          default: return true;
        }
      });
    }
    
    // Ordenação
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(b.data_compra).getTime() - new Date(a.data_compra).getTime();
        case "value":
          return b.valor_total - a.valor_total;
        case "due":
          const proximaA = a.parcelas.find(p => p.status !== 'paga');
          const proximaB = b.parcelas.find(p => p.status !== 'paga');
          if (!proximaA) return 1;
          if (!proximaB) return -1;
          return new Date(proximaA.data_vencimento).getTime() - new Date(proximaB.data_vencimento).getTime();
        default:
          return 0;
      }
    });
    
    return filtered;
  }, [filterCard, filterStatus, sortBy]);

  // Agrupar por cartão para view "Por Cartão"
  const comprasPorCartao = useMemo(() => {
    return comprasFiltradas.reduce((acc, compra) => {
      if (!acc[compra.cartao_id]) {
        acc[compra.cartao_id] = [];
      }
      acc[compra.cartao_id].push(compra);
      return acc;
    }, {} as Record<string, CompraParcelada[]>);
  }, [comprasFiltradas]);

  // Utilitários
  const getCartaoInfo = (cartaoId: string): Cartao | undefined => {
    return mockCartoes.find(c => c.id === cartaoId);
  };

  const getCategoryIcon = (categoria: string) => {
    const icons: { [key: string]: any } = {
      'Tecnologia': Smartphone,
      'Vestuário': ShoppingBag,
      'Casa': Home,
      'Eletrônicos': ElectronicsIcon,
      'Alimentação': Utensils,
      'Transporte': Car,
      'Entretenimento': Play
    };
    return icons[categoria] || ShoppingBag;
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

  const handleQuitacao = (compra: CompraParcelada) => {
    setSelectedQuitCompra(compra);
    setShowQuitModal(true);
  };

  const handleConfirmQuitacao = () => {
    toast({
      title: "Quitação simulada",
      description: `${selectedQuitCompra?.descricao} - Economia de R$ 200,00`,
    });
    setShowQuitModal(false);
    setSelectedQuitCompra(null);
  };

  const handleFileUpload = (files: FileList | null) => {
    if (files) {
      setUploadFiles(Array.from(files));
    }
  };

  const handleProcessUpload = async () => {
    setIsProcessing(true);
    setUploadProgress(0);
    
    // Simular processamento OCR
    for (let i = 0; i <= 100; i += 20) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUploadProgress(i);
    }
    
    // Simular resultados OCR
    setOcrResults([
      { id: 1, date: "2024-11-10", description: "Supermercado Extra", amount: -127.50, confidence: 0.95, selected: true },
      { id: 2, date: "2024-11-10", description: "Posto Ipiranga", amount: -89.90, confidence: 0.88, selected: true },
      { id: 3, date: "2024-11-09", description: "iFood", amount: -45.90, confidence: 0.92, selected: false }
    ]);
    
    setIsProcessing(false);
  };

  const handleImportTransactions = () => {
    const selectedCount = ocrResults.filter(r => r.selected).length;
    toast({
      title: "Transações importadas",
      description: `${selectedCount} transações adicionadas com sucesso`,
    });
    setShowUploadModal(false);
    setOcrResults([]);
    setUploadFiles([]);
  };

  return (
    <div className="page-content space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Minhas Parceladas</h1>
          <p className="text-sm text-muted-foreground">Consolidado de todas as compras parceladas</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setShowUploadModal(true)}
            data-testid="upload-extracts"
          >
            <Upload className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowValues(!showValues)}
            data-testid="toggle-values-visibility"
          >
            {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Header Consolidado */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Resumo Consolidado</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mobile-grid-2 mb-4">
            <div className="bg-info/10 p-4 rounded-lg border border-info/20">
              <p className="text-sm text-muted-foreground">Total Parcelado Ativo</p>
              <p className="text-2xl font-bold text-info" data-testid="total-installments">
                {showValues ? `R$ ${totaisConsolidados.totalParceladoAtivo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
              </p>
            </div>
            <div className="bg-success/10 p-4 rounded-lg border border-success/20">
              <p className="text-sm text-muted-foreground">Parcelas Pagas</p>
              <p className="text-xl font-bold text-success">
                {showValues ? `R$ ${totaisConsolidados.parcelasPagas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-muted-foreground">
                {totaisConsolidados.percentualPago.toFixed(1)}% do total
              </p>
            </div>
          </div>
          
          <div className="mobile-grid-2 mb-4">
            <div className="bg-warning/10 p-4 rounded-lg border border-warning/20">
              <p className="text-sm text-muted-foreground">Saldo Restante</p>
              <p className="text-xl font-bold text-warning">
                {showValues ? `R$ ${totaisConsolidados.saldoRestante.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-muted-foreground">
                {(100 - totaisConsolidados.percentualPago).toFixed(1)}% restante
              </p>
            </div>
            <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
              <p className="text-sm text-muted-foreground">Tempo Médio Restante</p>
              <p className="text-xl font-bold text-primary">
                {totaisConsolidados.tempoMedioRestante} meses
              </p>
            </div>
          </div>

          {/* Progress geral */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Progresso Geral</span>
              <span className="text-sm font-medium">{totaisConsolidados.percentualPago.toFixed(1)}%</span>
            </div>
            <Progress value={totaisConsolidados.percentualPago} className="h-3" />
          </div>

          {/* Resumo por status */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Resumo por Status</h4>
            <div className="mobile-grid-2 gap-2 text-xs">
              {totaisConsolidados.resumoPorStatus.atrasadas > 0 && (
                <div className="flex justify-between p-2 bg-danger/10 rounded border border-danger/20">
                  <span className="text-danger">🔴 Atrasadas: {totaisConsolidados.resumoPorStatus.atrasadas}</span>
                  <span className="font-bold text-danger">
                    {showValues ? `R$ ${totaisConsolidados.resumoPorStatus.valorAtrasado.toFixed(2)}` : "R$ •••"}
                  </span>
                </div>
              )}
              <div className="flex justify-between p-2 bg-warning/10 rounded border border-warning/20">
                <span className="text-warning">🟡 Próximas: {totaisConsolidados.resumoPorStatus.proximas}</span>
                <span className="font-bold text-warning">
                  {showValues ? `R$ ${totaisConsolidados.resumoPorStatus.valorProximo.toFixed(2)}` : "R$ •••"}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-success/10 rounded border border-success/20">
                <span className="text-success">🟢 Em dia: {totaisConsolidados.resumoPorStatus.emDia}</span>
                <span className="font-bold text-success">
                  {showValues ? `R$ ${totaisConsolidados.resumoPorStatus.valorFuturo.toFixed(2)}` : "R$ •••"}
                </span>
              </div>
              <div className="flex justify-between p-2 bg-info/10 rounded border border-info/20">
                <span className="text-info">🔵 Futuras: {totaisConsolidados.resumoPorStatus.emDia}</span>
                <span className="font-bold text-info">
                  {showValues ? `R$ ${totaisConsolidados.resumoPorStatus.valorFuturo.toFixed(2)}` : "R$ •••"}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controles e Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span className="font-medium text-sm">Filtros e Visualização</span>
            </div>
            
            <div className="mobile-grid-3 gap-2">
              <Select value={filterCard} onValueChange={setFilterCard}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os cartões" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os cartões</SelectItem>
                  {mockCartoes.map(cartao => (
                    <SelectItem key={cartao.id} value={cartao.id}>{cartao.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos status</SelectItem>
                  <SelectItem value="em-dia">Em dia</SelectItem>
                  <SelectItem value="atrasado">Atrasado</SelectItem>
                  <SelectItem value="quitado">Quitado</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Data compra</SelectItem>
                  <SelectItem value="value">Valor</SelectItem>
                  <SelectItem value="due">Vencimento próximo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex space-x-2">
              <Button 
                variant={viewMode === "list" ? "default" : "outline"} 
                size="sm"
                onClick={() => setViewMode("list")}
              >
                Lista
              </Button>
              <Button 
                variant={viewMode === "timeline" ? "default" : "outline"} 
                size="sm"
                onClick={() => setViewMode("timeline")}
              >
                Timeline
              </Button>
              <Button 
                variant={viewMode === "card" ? "default" : "outline"} 
                size="sm"
                onClick={() => setViewMode("card")}
              >
                Por Cartão
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ações Globais */}
      {totaisConsolidados.resumoPorStatus.atrasadas > 0 && (
        <Card className="border-danger/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-danger" />
                <div>
                  <p className="font-medium text-danger">Parcelas em Atraso</p>
                  <p className="text-sm text-muted-foreground">
                    {totaisConsolidados.resumoPorStatus.atrasadas} parcela(s) - Total: R$ {totaisConsolidados.resumoPorStatus.valorAtrasado.toFixed(2)}
                  </p>
                </div>
              </div>
              <Button variant="destructive" size="sm">
                Pagar Todas em Atraso
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Views */}
      <div className="space-y-4">
        {viewMode === "list" && (
          <div className="space-y-4">
            {comprasFiltradas.map((compra) => {
              const resumo = calcularResumoCompra(compra);
              const isExpanded = expandedPurchases.has(compra.id);
              const Icon = getCategoryIcon(compra.categoria);
              const cartao = getCartaoInfo(compra.cartao_id);
              
              return (
                <Card key={compra.id} className="border-l-4 border-l-primary" data-testid={`purchase-${compra.id}`}>
                  <CardContent className="p-4">
                    {/* Header da compra */}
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
                            {cartao?.nome} • {compra.loja}
                          </p>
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

                    {/* Ações da compra */}
                    <div className="mt-3 flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleQuitacao(compra)}
                      >
                        <Target className="w-4 h-4 mr-1" />
                        Simular Quitação
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-1" />
                        Extrato
                      </Button>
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
                                
                                <div className="flex items-center gap-2">
                                  <div className="text-right">
                                    <p className="font-semibold">
                                      {showValues ? `R$ ${valorTotal.toFixed(2)}` : "R$ ••••"}
                                    </p>
                                    {statusInfo.status === 'vencida' && statusInfo.valor_com_juros && (
                                      <p className="text-xs text-danger">
                                        +R$ {(statusInfo.valor_com_juros - parcela.valor_parcela + (statusInfo.valor_multa || 0)).toFixed(2)} juros/multa
                                      </p>
                                    )}
                                  </div>
                                  
                                  {statusInfo.status !== 'paga' && (
                                    <Button 
                                      variant={statusInfo.status === 'vencida' ? "destructive" : "outline"} 
                                      size="sm"
                                      onClick={() => handlePayInstallment(
                                        `${compra.id}-${parcela.numero_parcela}`,
                                        parcela.numero_parcela,
                                        compra.descricao
                                      )}
                                      disabled={isLoading}
                                      data-testid={`pay-installment-${compra.id}-${parcela.numero_parcela}`}
                                    >
                                      {isLoading ? "..." : statusInfo.status === 'vencida' ? 'Pagar Agora' : 'Pagar'}
                                    </Button>
                                  )}
                                  
                                  {statusInfo.status === 'paga' && (
                                    <Badge variant="default" className="text-xs">
                                      ✓ Paga
                                    </Badge>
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
        )}

        {viewMode === "card" && (
          <div className="space-y-6">
            {Object.entries(comprasPorCartao).map(([cartaoId, compras]) => {
              const cartao = getCartaoInfo(cartaoId);
              const totalParcelado = compras.reduce((acc, compra) => acc + compra.valor_total, 0);
              const totalEmDia = compras
                .filter(compra => !calcularResumoCompra(compra).temAtraso)
                .reduce((acc, compra) => acc + calcularResumoCompra(compra).valorRestante, 0);
              const totalAtrasado = compras
                .filter(compra => calcularResumoCompra(compra).temAtraso)
                .reduce((acc, compra) => acc + calcularResumoCompra(compra).valorRestante, 0);

              return (
                <Card key={cartaoId}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <CreditCard className="w-5 h-5" />
                      <span>{cartao?.nome} ({compras.length} compras ativas)</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="mobile-grid-3 gap-2 mb-4 text-sm">
                      <div className="text-center p-2 bg-info/10 rounded">
                        <p className="text-muted-foreground">Total Parcelado</p>
                        <p className="font-bold text-info">
                          {showValues ? `R$ ${totalParcelado.toFixed(2)}` : "R$ •••••"}
                        </p>
                      </div>
                      <div className="text-center p-2 bg-success/10 rounded">
                        <p className="text-muted-foreground">Em Dia</p>
                        <p className="font-bold text-success">
                          {showValues ? `R$ ${totalEmDia.toFixed(2)}` : "R$ •••••"}
                        </p>
                      </div>
                      <div className="text-center p-2 bg-danger/10 rounded">
                        <p className="text-muted-foreground">Atrasado</p>
                        <p className="font-bold text-danger">
                          {showValues ? `R$ ${totalAtrasado.toFixed(2)}` : "R$ •••••"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {compras.map(compra => {
                        const resumo = calcularResumoCompra(compra);
                        const Icon = getCategoryIcon(compra.categoria);
                        
                        return (
                          <div key={compra.id} className="flex items-center justify-between p-2 border rounded">
                            <div className="flex items-center space-x-2">
                              <Icon className="w-4 h-4" />
                              <div>
                                <p className="text-sm font-medium">{compra.descricao}</p>
                                <p className="text-xs text-muted-foreground">
                                  {resumo.totalPagas}/{compra.numero_parcelas} pagas
                                </p>
                              </div>
                            </div>
                            <Badge variant={resumo.temAtraso ? "destructive" : "default"}>
                              {resumo.statusGeral}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {viewMode === "timeline" && (
          <Card>
            <CardHeader>
              <CardTitle>Timeline Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {["Janeiro 2024", "Fevereiro 2024", "Março 2024"].map((mes, index) => (
                  <div key={mes} className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">{mes}</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between p-2 bg-danger/10 rounded">
                        <span className="text-sm">iPhone 15 - Parcela 5/12</span>
                        <span className="font-medium text-danger">R$ 500 - ATRASADA</span>
                      </div>
                      <div className="flex justify-between p-2 bg-success/10 rounded">
                        <span className="text-sm">Notebook Dell - Parcela 7/10</span>
                        <span className="font-medium text-success">R$ 240 - Em dia</span>
                      </div>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-bold">
                      <span>TOTAL {mes.split(' ')[0].toUpperCase()}:</span>
                      <span>R$ 740,00</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal Simulação Quitação */}
      <Dialog open={showQuitModal} onOpenChange={setShowQuitModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Simular Quitação Antecipada</DialogTitle>
            <DialogDescription>
              Calcule a economia ao quitar antecipadamente uma compra parcelada.
            </DialogDescription>
          </DialogHeader>
          
          {selectedQuitCompra && (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="font-medium">{selectedQuitCompra.descricao}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedQuitCompra.numero_parcelas}x de R$ {(selectedQuitCompra.valor_total / selectedQuitCompra.numero_parcelas).toFixed(2)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Valor restante:</span>
                  <span>R$ 3.999,00</span>
                </div>
                <div className="flex justify-between text-success">
                  <span>Desconto quitação (5%):</span>
                  <span>- R$ 200,00</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Valor à vista:</span>
                  <span className="text-primary">R$ 3.799,00</span>
                </div>
                <div className="flex justify-between text-success">
                  <span>Economia:</span>
                  <span>R$ 200,00</span>
                </div>
              </div>

              <div className="space-y-2">
                <Button onClick={handleConfirmQuitacao} className="w-full">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Confirmar Quitação Antecipada
                </Button>
                <Button variant="outline" onClick={() => setShowQuitModal(false)} className="w-full">
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Upload de Extratos */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload de Extratos</DialogTitle>
            <DialogDescription>
              Envie extratos bancários para análise automática de transações parceladas.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Drag & Drop Area */}
            <div 
              className="border-2 border-dashed border-primary/20 rounded-lg p-8 text-center hover:border-primary/40 transition-colors cursor-pointer"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">Arraste arquivos aqui</p>
              <p className="text-sm text-muted-foreground mb-4">
                Ou clique para selecionar • PDF, JPG, PNG
              </p>
              <input
                id="file-upload"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
            </div>

            {/* Arquivos selecionados */}
            {uploadFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Arquivos Selecionados</h4>
                {uploadFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center space-x-2">
                      {file.type.includes('pdf') ? <FileText className="w-4 h-4" /> : <FileImage className="w-4 h-4" />}
                      <span className="text-sm">{file.name}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setUploadFiles(files => files.filter((_, i) => i !== index))}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Processamento */}
            {isProcessing && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 animate-pulse text-primary" />
                  <span className="text-sm">Processando OCR...</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-xs text-muted-foreground text-center">
                  {uploadProgress < 40 ? "Analisando documento..." : 
                   uploadProgress < 80 ? "Extraindo transações..." : "Categorizando gastos..."}
                </p>
              </div>
            )}

            {/* Resultados OCR */}
            {ocrResults.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Transações Detectadas</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {ocrResults.map((result) => (
                    <div key={result.id} className="flex items-center space-x-2 p-2 border rounded">
                      <input
                        type="checkbox"
                        checked={result.selected}
                        onChange={(e) => {
                          setOcrResults(results => 
                            results.map(r => 
                              r.id === result.id ? { ...r, selected: e.target.checked } : r
                            )
                          );
                        }}
                      />
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <span className="text-sm">{result.description}</span>
                          <span className="font-medium">R$ {Math.abs(result.amount).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{result.date}</span>
                          <span>Confiança: {(result.confidence * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ações */}
            <div className="flex space-x-2">
              {uploadFiles.length > 0 && !isProcessing && ocrResults.length === 0 && (
                <Button onClick={handleProcessUpload} className="flex-1">
                  <Zap className="w-4 h-4 mr-2" />
                  Processar com OCR
                </Button>
              )}
              {ocrResults.length > 0 && (
                <Button onClick={handleImportTransactions} className="flex-1">
                  <Check className="w-4 h-4 mr-2" />
                  Importar Selecionadas ({ocrResults.filter(r => r.selected).length})
                </Button>
              )}
              <Button variant="outline" onClick={() => setShowUploadModal(false)}>
                Fechar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}