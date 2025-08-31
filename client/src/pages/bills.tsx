import { useState, useMemo } from "react";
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

  // Calcular resumo geral
  const resumoGeral = useMemo(() => calcularResumoGeral(mockBills), []);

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

  const handleMarkAsPaid = (billData: any) => {
    toast({
      title: "Conta marcada como paga",
      description: `${selectedBill?.name} foi marcada como paga`
    });
    setShowPayModal(false);
    setSelectedBill(null);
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
      <Card key={bill.id} className={`${statusColors} border-l-4`} data-testid={`bill-card-${bill.id}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 flex-1">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                bill.statusInfo.status === 'vencido' ? 'bg-danger/20' :
                bill.statusInfo.status === 'pendente' ? 'bg-warning/20' :
                bill.statusInfo.status === 'programado' ? 'bg-info/20' : 'bg-success/20'
              }`}>
                <Icon className={`w-6 h-6 ${
                  bill.statusInfo.status === 'vencido' ? 'text-danger' :
                  bill.statusInfo.status === 'pendente' ? 'text-warning' :
                  bill.statusInfo.status === 'programado' ? 'text-info' : 'text-success'
                }`} />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <p className="font-semibold">{bill.name}</p>
                  <Badge variant="outline" className="text-xs">
                    {getStatusLabel(bill.statusInfo.status)}
                  </Badge>
                </div>
                
                {/* Informações específicas por status */}
                {bill.statusInfo.status === 'vencido' && (
                  <div className="space-y-1">
                    <p className="text-sm">Valor original: R$ {parseFloat(bill.amount).toFixed(2)}</p>
                    <p className="text-sm text-danger">{formatDaysMessage(bill.statusInfo.diasEmAtraso, bill.statusInfo.status)}</p>
                    <p className="text-xs text-warning">Juros: R$ {bill.statusInfo.juros.toFixed(2)} • Multa: R$ {bill.statusInfo.multa.toFixed(2)}</p>
                    <p className="font-bold text-danger text-lg">TOTAL: R$ {bill.statusInfo.valorCorrigido.toFixed(2)}</p>
                  </div>
                )}
                
                {bill.statusInfo.status === 'pendente' && (
                  <div className="space-y-1">
                    <p className="text-lg font-bold text-warning">R$ {parseFloat(bill.amount).toFixed(2)}</p>
                    <p className="text-sm text-warning">{formatDaysMessage(bill.statusInfo.diasEmAtraso, bill.statusInfo.status)}</p>
                  </div>
                )}
                
                {bill.statusInfo.status === 'programado' && (
                  <div className="space-y-1">
                    <p className="text-lg font-bold text-info">R$ {parseFloat(bill.amount).toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">
                      Vence em {Math.ceil((new Date(bill.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Agendada para {new Date(bill.dueDate).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                )}
                
                {['pago', 'em_dia'].includes(bill.statusInfo.status) && (
                  <div className="space-y-1">
                    <p className="text-lg font-bold text-success">R$ {parseFloat(bill.amount).toFixed(2)}</p>
                    <p className="text-sm text-success">
                      Pago em {new Date(bill.dueDate).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-success">
                      ✓ {bill.statusInfo.status === 'em_dia' ? 'Em dia' : 'Pago após vencimento'}
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {showActions && (
              <div className="flex flex-col space-y-2">
                {bill.statusInfo.status === 'vencido' && (
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`pay-now-${bill.id}`}
                  >
                    PAGAR AGORA
                  </Button>
                )}
                
                {bill.statusInfo.status === 'pendente' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`mark-paid-${bill.id}`}
                  >
                    Marcar como paga
                  </Button>
                )}
                
                {bill.statusInfo.status === 'programado' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handlePayBill(bill)}
                    data-testid={`pay-early-${bill.id}`}
                  >
                    Pagar antecipado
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
      {/* Dashboard Consolidado "MINHAS DÍVIDAS" */}
      <Card className="border-2 border-danger/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold">MINHAS DÍVIDAS</CardTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowBalance(!showBalance)}
              data-testid="toggle-balance-visibility"
            >
              {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-danger/10 p-4 rounded-lg border border-danger/20">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-danger" />
                <span className="text-sm font-medium">Total em atraso</span>
              </div>
              <p className="text-2xl font-bold text-danger" data-testid="total-overdue">
                {showBalance ? `R$ ${resumoGeral.totalAtrasado.toFixed(2)}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-danger">{resumoGeral.contasAtrasadas} conta(s) vencida(s)</p>
            </div>
            
            <div className="bg-info/10 p-4 rounded-lg border border-info/20">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-5 h-5 text-info" />
                <span className="text-sm font-medium">Total a pagar (futuras)</span>
              </div>
              <p className="text-2xl font-bold text-info" data-testid="total-future">
                {showBalance ? `R$ ${resumoGeral.totalFuturo.toFixed(2)}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-info">{resumoGeral.contasFuturas + resumoGeral.contasPendentes} conta(s) pendente(s)</p>
            </div>
            
            <div className="bg-success/10 p-4 rounded-lg border border-success/20">
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <span className="text-sm font-medium">Saldo atual</span>
              </div>
              <p className="text-2xl font-bold text-success" data-testid="current-balance">
                {showBalance ? `R$ ${resumoGeral.saldoAtual.toFixed(2)}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-success">Disponível</p>
            </div>
            
            <div className={`p-4 rounded-lg border ${
              resumoGeral.resultado >= 0 
                ? 'bg-success/10 border-success/20' 
                : 'bg-danger/10 border-danger/20'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                {resumoGeral.resultado >= 0 ? (
                  <TrendingUp className="w-5 h-5 text-success" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-danger" />
                )}
                <span className="text-sm font-medium">Resultado</span>
              </div>
              <p className={`text-2xl font-bold ${
                resumoGeral.resultado >= 0 ? 'text-success' : 'text-danger'
              }`} data-testid="net-result">
                {showBalance ? (
                  `${resumoGeral.resultado >= 0 ? 'SOBRA' : 'FALTA'} R$ ${Math.abs(resumoGeral.resultado).toFixed(2)}`
                ) : "R$ ••••••"}
              </p>
              <p className={`text-xs ${resumoGeral.resultado >= 0 ? 'text-success' : 'text-danger'}`}>
                {resumoGeral.resultado >= 0 ? 'Situação controlada' : 'Atenção necessária'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs de Visualização */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="todas" data-testid="tab-all">
            Todas ({billsByStatus.todas.length})
          </TabsTrigger>
          <TabsTrigger value="vencidas" data-testid="tab-overdue">
            Atrasadas ({billsByStatus.vencidas.length})
          </TabsTrigger>
          <TabsTrigger value="hoje" data-testid="tab-today">
            Hoje ({billsByStatus.hoje.length})
          </TabsTrigger>
          <TabsTrigger value="programadas" data-testid="tab-scheduled">
            Programadas ({billsByStatus.programadas.length})
          </TabsTrigger>
          <TabsTrigger value="pagas" data-testid="tab-paid">
            Pagas ({billsByStatus.pagas.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="todas" className="space-y-4">
          <div className="space-y-4">
            {billsByStatus.todas.map(bill => renderBillCard(bill))}
          </div>
        </TabsContent>

        <TabsContent value="vencidas" className="space-y-4">
          {/* Resumo Especial para Atrasadas */}
          <Card className="border-danger/50 bg-danger/5">
            <CardContent className="p-4">
              <h3 className="font-bold text-danger mb-2">⚠️ {billsByStatus.vencidas.length} contas atrasadas</h3>
              <div className="space-y-1">
                <p className="text-sm">
                  Valor original: R$ {billsByStatus.vencidas.reduce((sum, bill) => sum + parseFloat(bill.amount), 0).toFixed(2)}
                </p>
                <p className="text-sm text-warning">
                  Juros + multa: R$ {billsByStatus.vencidas.reduce((sum, bill) => sum + bill.statusInfo.juros + bill.statusInfo.multa, 0).toFixed(2)}
                </p>
                <p className="text-lg font-bold text-danger">
                  TOTAL A PAGAR: R$ {billsByStatus.vencidas.reduce((sum, bill) => sum + bill.statusInfo.valorCorrigido, 0).toFixed(2)}
                </p>
              </div>
              <div className="flex space-x-2 mt-3">
                <Button variant="destructive" size="sm" data-testid="pay-all-overdue">
                  Pagar todas
                </Button>
                <Button variant="outline" size="sm" data-testid="negotiate-overdue">
                  Negociar
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <div className="space-y-4">
            {billsByStatus.vencidas
              .sort((a, b) => b.statusInfo.diasEmAtraso - a.statusInfo.diasEmAtraso)
              .map(bill => renderBillCard(bill))}
          </div>
        </TabsContent>

        <TabsContent value="hoje" className="space-y-4">
          <div className="space-y-4">
            {billsByStatus.hoje.map(bill => renderBillCard(bill))}
          </div>
        </TabsContent>

        <TabsContent value="programadas" className="space-y-4">
          <div className="space-y-4">
            {billsByStatus.programadas.map(bill => renderBillCard(bill))}
          </div>
        </TabsContent>

        <TabsContent value="pagas" className="space-y-4">
          <div className="space-y-4">
            {billsByStatus.pagas.map(bill => renderBillCard(bill, false))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Timeline de Vencimentos */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Timeline - Próximos 30 dias</CardTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => toggleSection('timeline')}
            >
              {collapsedSections.has('timeline') ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </Button>
          </div>
        </CardHeader>
        {!collapsedSections.has('timeline') && (
          <CardContent>
            <div className="space-y-3">
              {Object.entries(timelineData).slice(0, 10).map(([date, bills]) => {
                const dateObj = new Date(date);
                const isToday = dateObj.toDateString() === new Date().toDateString();
                const totalDay = bills.reduce((sum, bill) => sum + parseFloat(bill.amount), 0);
                
                return (
                  <div key={date} className={`p-3 rounded-lg border ${isToday ? 'border-warning bg-warning/5' : 'border-border'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <p className={`font-medium ${isToday ? 'text-warning' : ''}`}>
                        {isToday ? 'HOJE' : dateObj.toLocaleDateString('pt-BR', { 
                          weekday: 'short', 
                          day: '2-digit', 
                          month: '2-digit' 
                        })}
                      </p>
                      <Badge variant={isToday ? 'destructive' : 'outline'}>
                        R$ {totalDay.toFixed(2)}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      {bills.map(bill => (
                        <div key={bill.id} className="text-sm flex justify-between">
                          <span>{bill.name}</span>
                          <span>R$ {parseFloat(bill.amount).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Modal "MARCAR COMO PAGA AVANÇADO" */}
      <Dialog open={showPayModal} onOpenChange={setShowPayModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Marcar como Paga - {selectedBill?.name}</DialogTitle>
            <DialogDescription>
              Confirme o pagamento desta conta e registre os detalhes da transação.
            </DialogDescription>
          </DialogHeader>
          
          {selectedBill && (
            <div className="space-y-4">
              <div className="bg-muted p-3 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Valor original:</span>
                  <span className="font-medium">R$ {parseFloat(selectedBill.amount).toFixed(2)}</span>
                </div>
                
                {selectedBill.statusInfo.status === 'vencido' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm text-warning">Juros calculado:</span>
                      <span className="font-medium text-warning">R$ {selectedBill.statusInfo.juros.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-warning">Multa:</span>
                      <span className="font-medium text-warning">R$ {selectedBill.statusInfo.multa.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="font-bold">Total sugerido:</span>
                      <span className="font-bold text-danger">R$ {selectedBill.statusInfo.valorCorrigido.toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
              
              <div className="space-y-3">
                <div>
                  <Label htmlFor="amount-paid">Valor pago</Label>
                  <Input 
                    id="amount-paid"
                    type="number" 
                    step="0.01"
                    placeholder="Digite o valor pago"
                    defaultValue={selectedBill.statusInfo.valorCorrigido.toFixed(2)}
                  />
                </div>
                
                <div>
                  <Label htmlFor="payment-date">Data do pagamento</Label>
                  <Input 
                    id="payment-date"
                    type="date" 
                    defaultValue={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div>
                  <Label htmlFor="payment-method">Método de pagamento</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o método" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pix">PIX</SelectItem>
                      <SelectItem value="credit">Cartão de Crédito</SelectItem>
                      <SelectItem value="debit">Cartão de Débito</SelectItem>
                      <SelectItem value="transfer">Transferência</SelectItem>
                      <SelectItem value="cash">Dinheiro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="observations">Observações</Label>
                  <Textarea 
                    id="observations"
                    placeholder="Observações sobre o pagamento (opcional)"
                    rows={3}
                  />
                </div>
              </div>
              
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowPayModal(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handleMarkAsPaid}
                  data-testid="confirm-payment"
                >
                  Confirmar Pagamento
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}