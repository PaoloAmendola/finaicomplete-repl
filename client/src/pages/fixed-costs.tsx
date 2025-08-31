import { useState, useMemo } from "react";
import { 
  Home, Zap, Droplets, Flame, Wifi, Smartphone, Shield, 
  Play, Music, Coffee, Car, Heart, TrendingUp, TrendingDown,
  AlertTriangle, Calculator, Eye, EyeOff, Edit, Pause, X, 
  Plus, Clock, Calendar, ExternalLink, BarChart3, Target,
  CheckCircle2, DollarSign, Lightbulb, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

interface FixedCost {
  id: string;
  name: string;
  amount: number;
  category: 'essential' | 'subscription' | 'service';
  nextCharge: Date;
  status: 'active' | 'paused' | 'canceled';
  icon: string;
  isRecurring: boolean;
  canCancel: boolean;
  canRenegotiate: boolean;
  cancelUrl?: string;
  usage?: string; // Para ROI de assinaturas
  marketComparison?: {
    averagePrice: number;
    competitors: string[];
  };
}

const mockFixedCosts: FixedCost[] = [
  // ESSENCIAIS
  {
    id: '1',
    name: 'Aluguel - Apartamento',
    amount: 1800.00,
    category: 'essential',
    nextCharge: new Date('2024-12-01'),
    status: 'active',
    icon: 'home',
    isRecurring: true,
    canCancel: false,
    canRenegotiate: false,
  },
  {
    id: '2',
    name: 'Conta de Luz - Enel',
    amount: 189.50,
    category: 'essential', 
    nextCharge: new Date('2024-11-15'),
    status: 'active',
    icon: 'zap',
    isRecurring: true,
    canCancel: false,
    canRenegotiate: false,
  },
  {
    id: '3',
    name: 'Conta de Água - Sabesp',
    amount: 67.90,
    category: 'essential',
    nextCharge: new Date('2024-11-22'),
    status: 'active',
    icon: 'droplets',
    isRecurring: true,
    canCancel: false,
    canRenegotiate: false,
  },
  {
    id: '4',
    name: 'Conta de Gás - Ultragaz',
    amount: 89.90,
    category: 'essential',
    nextCharge: new Date('2024-11-28'),
    status: 'active',
    icon: 'flame',
    isRecurring: true,
    canCancel: false,
    canRenegotiate: false,
  },

  // ASSINATURAS
  {
    id: '5',
    name: 'Netflix Premium',
    amount: 55.90,
    category: 'subscription',
    nextCharge: new Date('2024-11-18'),
    status: 'active',
    icon: 'play',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: false,
    cancelUrl: 'https://netflix.com/cancel',
    usage: '45h/mês • ROI: R$ 1,24/hora',
  },
  {
    id: '6',
    name: 'Spotify Premium Family',
    amount: 34.90,
    category: 'subscription',
    nextCharge: new Date('2024-11-25'),
    status: 'active',
    icon: 'music',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: false,
    cancelUrl: 'https://spotify.com/cancel',
    usage: '120h/mês • ROI: R$ 0,29/hora',
  },
  {
    id: '7',
    name: 'YouTube Premium',
    amount: 24.90,
    category: 'subscription',
    nextCharge: new Date('2024-11-20'),
    status: 'active',
    icon: 'play',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: false,
    usage: '30h/mês • ROI: R$ 0,83/hora',
  },
  {
    id: '8',
    name: 'Adobe Creative Cloud',
    amount: 89.90,
    category: 'subscription',
    nextCharge: new Date('2024-11-30'),
    status: 'paused',
    icon: 'coffee',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: false,
    usage: 'Pausado desde Nov/24',
  },

  // SERVIÇOS
  {
    id: '9',
    name: 'Internet - Vivo Fibra 300MB',
    amount: 129.90,
    category: 'service',
    nextCharge: new Date('2024-11-20'),
    status: 'active',
    icon: 'wifi',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: true,
    marketComparison: {
      averagePrice: 119.90,
      competitors: ['Claro (R$ 109,90)', 'TIM (R$ 99,90)', 'Oi (R$ 89,90)']
    }
  },
  {
    id: '10',
    name: 'Plano Celular - Vivo 20GB',
    amount: 89.90,
    category: 'service',
    nextCharge: new Date('2024-11-25'),
    status: 'active',
    icon: 'smartphone',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: true,
    marketComparison: {
      averagePrice: 79.90,
      competitors: ['Claro (R$ 69,90)', 'TIM (R$ 59,90)', 'Oi (R$ 49,90)']
    }
  },
  {
    id: '11',
    name: 'Seguro Auto - Porto Seguro',
    amount: 245.80,
    category: 'service',
    nextCharge: new Date('2024-12-05'),
    status: 'active',
    icon: 'shield',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: true,
    marketComparison: {
      averagePrice: 220.00,
      competitors: ['Bradesco (R$ 189,90)', 'SulAmérica (R$ 199,90)']
    }
  },
  {
    id: '12',
    name: 'Plano Saúde - Unimed',
    amount: 380.00,
    category: 'service',
    nextCharge: new Date('2024-11-20'),
    status: 'active',
    icon: 'heart',
    isRecurring: true,
    canCancel: true,
    canRenegotiate: true,
  }
];

// Sugestões automáticas baseadas em transações
const detectedRecurring = [
  {
    name: 'Amazon Prime',
    amount: 19.90,
    frequency: 'mensal',
    confidence: 95,
    category: 'subscription'
  },
  {
    name: 'iFood Pro',
    amount: 14.90,
    frequency: 'mensal', 
    confidence: 88,
    category: 'subscription'
  },
  {
    name: 'Uber One',
    amount: 24.90,
    frequency: 'mensal',
    confidence: 92,
    category: 'subscription'
  }
];

export default function FixedCosts() {
  const { toast } = useToast();
  const [showValues, setShowValues] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showSimulator, setShowSimulator] = useState(false);
  const [simulatorItems, setSimulatorItems] = useState<string[]>([]);

  const monthlyIncome = 4500.00; // Poderia vir de configuração do usuário

  const getIcon = (iconName: string) => {
    const icons: { [key: string]: any } = {
      home: Home,
      zap: Zap,
      droplets: Droplets,
      flame: Flame,
      wifi: Wifi,
      smartphone: Smartphone,
      shield: Shield,
      play: Play,
      music: Music,
      coffee: Coffee,
      heart: Heart,
    };
    return icons[iconName] || DollarSign;
  };

  const filteredCosts = useMemo(() => {
    return selectedCategory === 'all' 
      ? mockFixedCosts 
      : mockFixedCosts.filter(cost => cost.category === selectedCategory);
  }, [selectedCategory]);

  const analysis = useMemo(() => {
    const activeCosts = mockFixedCosts.filter(cost => cost.status === 'active');
    const totalFixed = activeCosts.reduce((sum, cost) => sum + cost.amount, 0);
    const incomePercentage = (totalFixed / monthlyIncome) * 100;
    
    const byCategory = {
      essential: activeCosts.filter(c => c.category === 'essential').reduce((sum, c) => sum + c.amount, 0),
      subscription: activeCosts.filter(c => c.category === 'subscription').reduce((sum, c) => sum + c.amount, 0),
      service: activeCosts.filter(c => c.category === 'service').reduce((sum, c) => sum + c.amount, 0),
    };

    const savings = mockFixedCosts.filter(c => c.status === 'paused' || c.status === 'canceled')
      .reduce((sum, c) => sum + c.amount, 0);

    return {
      totalFixed,
      incomePercentage,
      byCategory,
      annualCost: totalFixed * 12,
      brazilianAverage: 65, // % média brasileira
      trend: '+3.2%', // Tendência 
      savings,
      opportunities: [
        { name: 'Internet', potential: 40.00, action: 'Renegociar' },
        { name: 'Celular', potential: 30.00, action: 'Trocar plano' },
        { name: 'Seguros', potential: 55.80, action: 'Comparar' }
      ]
    };
  }, [monthlyIncome]);

  const getDaysUntilNextCharge = (date: Date) => {
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleAction = (costId: string, action: 'edit' | 'pause' | 'cancel' | 'reactivate') => {
    toast({
      title: `${action} custo fixo`,
      description: `Ação ${action} executada para item ${costId}`,
    });
  };

  const handleAddToFixed = (item: any) => {
    toast({
      title: "Custo fixo adicionado",
      description: `${item.name} foi adicionado aos seus custos fixos`,
    });
  };

  const calculateSimulatorSavings = () => {
    const selectedCosts = mockFixedCosts.filter(cost => simulatorItems.includes(cost.id));
    const monthlySavings = selectedCosts.reduce((sum, cost) => sum + cost.amount, 0);
    const annualSavings = monthlySavings * 12;
    const newIncomePercentage = ((analysis.totalFixed - monthlySavings) / monthlyIncome) * 100;
    
    return {
      monthlySavings,
      annualSavings,
      newIncomePercentage,
      selectedItems: selectedCosts.length
    };
  };

  const simulatorResults = useMemo(() => calculateSimulatorSavings(), [simulatorItems]);

  return (
    <div className="page-content space-y-6">
      {/* Header com Toggle de Valores */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Custos Fixos</h1>
          <p className="text-sm text-muted-foreground">Gestão inteligente de recorrências</p>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setShowValues(!showValues)}
          data-testid="toggle-values-visibility"
        >
          {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
      </div>

      {/* Análise Inteligente */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5" />
            <span>Análise Inteligente</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Custos Fixos</p>
              <p className="text-2xl font-bold text-primary" data-testid="total-fixed-costs">
                {showValues ? `R$ ${analysis.totalFixed.toFixed(2)}` : "R$ ••••••"}
              </p>
              <p className="text-xs text-muted-foreground">
                Anual: {showValues ? `R$ ${analysis.annualCost.toLocaleString('pt-BR')}` : "R$ ••••••"}
              </p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">% da Renda Comprometida</p>
              <p className={`text-2xl font-bold ${
                analysis.incomePercentage > 70 ? 'text-danger' : 
                analysis.incomePercentage > 50 ? 'text-warning' : 'text-success'
              }`} data-testid="income-percentage">
                {analysis.incomePercentage.toFixed(1)}%
              </p>
              <div className="flex items-center space-x-1">
                <p className="text-xs text-muted-foreground">
                  Média BR: {analysis.brazilianAverage}%
                </p>
                {analysis.incomePercentage < analysis.brazilianAverage ? (
                  <CheckCircle2 className="w-3 h-3 text-success" />
                ) : (
                  <AlertTriangle className="w-3 h-3 text-warning" />
                )}
              </div>
            </div>
          </div>

          <Progress 
            value={analysis.incomePercentage} 
            className="mb-4" 
            max={100}
          />

          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center p-2 bg-danger/10 rounded">
              <p className="text-xs text-muted-foreground">Essenciais</p>
              <p className="font-bold text-danger">
                {showValues ? `R$ ${analysis.byCategory.essential.toFixed(2)}` : "R$ •••"}
              </p>
            </div>
            <div className="text-center p-2 bg-warning/10 rounded">
              <p className="text-xs text-muted-foreground">Assinaturas</p>
              <p className="font-bold text-warning">
                {showValues ? `R$ ${analysis.byCategory.subscription.toFixed(2)}` : "R$ •••"}
              </p>
            </div>
            <div className="text-center p-2 bg-info/10 rounded">
              <p className="text-xs text-muted-foreground">Serviços</p>
              <p className="font-bold text-info">
                {showValues ? `R$ ${analysis.byCategory.service.toFixed(2)}` : "R$ •••"}
              </p>
            </div>
          </div>

          {analysis.savings > 0 && (
            <div className="flex items-center space-x-2 p-2 bg-success/10 rounded-lg">
              <TrendingDown className="w-4 h-4 text-success" />
              <p className="text-sm text-success">
                Economia de R$ {analysis.savings.toFixed(2)}/mês com cancelamentos
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Oportunidades de Economia */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="w-5 h-5" />
            <span>Oportunidades de Economia</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.opportunities.map((opp, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">{opp.name}</p>
                  <p className="text-sm text-muted-foreground">{opp.action}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-success">-R$ {opp.potential.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">por mês</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-success/10 rounded-lg border border-success/20">
            <p className="text-sm text-success font-medium">
              💡 Potencial total: R$ {analysis.opportunities.reduce((sum, opp) => sum + opp.potential, 0).toFixed(2)}/mês
            </p>
            <p className="text-xs text-muted-foreground">
              = R$ {(analysis.opportunities.reduce((sum, opp) => sum + opp.potential, 0) * 12).toLocaleString('pt-BR')}/ano
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Detecção Automática */}
      {detectedRecurring.length > 0 && (
        <Card className="border-warning/50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <span>Detecção Automática</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Identificamos possíveis custos fixos nas suas transações:
            </p>
            <div className="space-y-3">
              {detectedRecurring.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-warning/10 rounded-lg border border-warning/20">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="font-medium">{item.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {item.confidence}% confiança
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      R$ {item.amount.toFixed(2)}/{item.frequency} • Categoria: {item.category}
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleAddToFixed(item)}
                    data-testid={`add-detected-${index}`}
                  >
                    Adicionar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simulador */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Calculator className="w-5 h-5" />
              <span>Simulador de Economia</span>
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowSimulator(!showSimulator)}
              data-testid="toggle-simulator"
            >
              {showSimulator ? 'Fechar' : 'Simular'}
            </Button>
          </div>
        </CardHeader>
        {showSimulator && (
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Selecione os custos que gostaria de cancelar/pausar:
            </p>
            <div className="space-y-2 mb-4">
              {mockFixedCosts.filter(cost => cost.canCancel && cost.status === 'active').map(cost => (
                <div key={cost.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={simulatorItems.includes(cost.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSimulatorItems([...simulatorItems, cost.id]);
                      } else {
                        setSimulatorItems(simulatorItems.filter(id => id !== cost.id));
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{cost.name} - R$ {cost.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            {simulatorResults.selectedItems > 0 && (
              <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                <h4 className="font-medium text-success mb-2">Resultado da Simulação:</h4>
                <div className="space-y-1 text-sm">
                  <p>💰 Economia mensal: R$ {simulatorResults.monthlySavings.toFixed(2)}</p>
                  <p>🎯 Economia anual: R$ {simulatorResults.annualSavings.toLocaleString('pt-BR')}</p>
                  <p>📊 Nova % da renda: {simulatorResults.newIncomePercentage.toFixed(1)}%</p>
                  <p>✅ {simulatorResults.selectedItems} item(s) selecionado(s)</p>
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Tabs de Categorização */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">Todos ({mockFixedCosts.length})</TabsTrigger>
          <TabsTrigger value="essential">
            🏠 Essenciais ({mockFixedCosts.filter(c => c.category === 'essential').length})
          </TabsTrigger>
          <TabsTrigger value="subscription">
            📱 Assinaturas ({mockFixedCosts.filter(c => c.category === 'subscription').length})
          </TabsTrigger>
          <TabsTrigger value="service">
            🔧 Serviços ({mockFixedCosts.filter(c => c.category === 'service').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4">
          {selectedCategory === 'essential' && (
            <div className="bg-danger/5 border border-danger/20 rounded-lg p-4 mb-4">
              <h3 className="font-bold text-danger mb-2">🏠 CUSTOS ESSENCIAIS</h3>
              <p className="text-sm text-muted-foreground mb-2">
                {((analysis.byCategory.essential / monthlyIncome) * 100).toFixed(1)}% da sua renda está comprometida
              </p>
              <p className="text-xs text-danger">⚠️ Estes custos não podem ser cortados</p>
            </div>
          )}

          <div className="space-y-4">
            {filteredCosts.map((cost) => {
              const Icon = getIcon(cost.icon);
              const daysUntil = getDaysUntilNextCharge(cost.nextCharge);
              
              return (
                <Card 
                  key={cost.id} 
                  className={`${
                    cost.category === 'essential' ? 'border-danger/30' :
                    cost.category === 'subscription' ? 'border-warning/30' : 'border-info/30'
                  } ${cost.status === 'paused' ? 'opacity-60' : ''}`}
                  data-testid={`fixed-cost-${cost.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          cost.category === 'essential' ? 'bg-danger/20' :
                          cost.category === 'subscription' ? 'bg-warning/20' : 'bg-info/20'
                        }`}>
                          <Icon className={`w-6 h-6 ${
                            cost.category === 'essential' ? 'text-danger' :
                            cost.category === 'subscription' ? 'text-warning' : 'text-info'
                          }`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="font-semibold">{cost.name}</p>
                            <Badge variant={
                              cost.status === 'active' ? 'default' :
                              cost.status === 'paused' ? 'secondary' : 'destructive'
                            }>
                              {cost.status === 'active' ? 'Ativo' :
                               cost.status === 'paused' ? 'Pausado' : 'Cancelado'}
                            </Badge>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-lg font-bold">
                                {showValues ? `R$ ${cost.amount.toFixed(2)}` : "R$ ••••"}
                                <span className="text-sm text-muted-foreground font-normal">/mês</span>
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Anual: {showValues ? `R$ ${(cost.amount * 12).toLocaleString('pt-BR')}` : "R$ ••••••"}
                              </p>
                            </div>
                            
                            {cost.status === 'active' && (
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">
                                  Próxima cobrança: {daysUntil === 0 ? 'Hoje' : 
                                    daysUntil === 1 ? 'Amanhã' : `${daysUntil} dias`}
                                </p>
                              </div>
                            )}
                            
                            {cost.usage && (
                              <p className="text-xs text-muted-foreground">{cost.usage}</p>
                            )}
                            
                            {cost.marketComparison && (
                              <div className="text-xs text-warning">
                                ⚠️ Acima da média: R$ {cost.marketComparison.averagePrice.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        {cost.canCancel && cost.status === 'active' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleAction(cost.id, 'edit')}
                              data-testid={`edit-cost-${cost.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleAction(cost.id, 'pause')}
                              data-testid={`pause-cost-${cost.id}`}
                            >
                              <Pause className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleAction(cost.id, 'cancel')}
                              data-testid={`cancel-cost-${cost.id}`}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        
                        {cost.status === 'paused' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleAction(cost.id, 'reactivate')}
                            data-testid={`reactivate-cost-${cost.id}`}
                          >
                            Reativar
                          </Button>
                        )}
                        
                        {cost.canRenegotiate && (
                          <Button 
                            size="sm" 
                            variant="secondary"
                            data-testid={`renegotiate-cost-${cost.id}`}
                          >
                            Renegociar
                          </Button>
                        )}
                        
                        {cost.cancelUrl && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => window.open(cost.cancelUrl, '_blank')}
                            data-testid={`cancel-link-${cost.id}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {cost.marketComparison && (
                      <div className="mt-3 p-2 bg-muted rounded text-xs">
                        <p className="font-medium mb-1">Comparação de mercado:</p>
                        {cost.marketComparison.competitors.map((comp, index) => (
                          <p key={index} className="text-muted-foreground">{comp}</p>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Calendário de Renovações */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Próximas Renovações</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {mockFixedCosts
              .filter(cost => cost.status === 'active')
              .sort((a, b) => new Date(a.nextCharge).getTime() - new Date(b.nextCharge).getTime())
              .slice(0, 5)
              .map(cost => {
                const daysUntil = getDaysUntilNextCharge(cost.nextCharge);
                return (
                  <div key={cost.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium text-sm">{cost.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {cost.nextCharge.toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">
                        {showValues ? `R$ ${cost.amount.toFixed(2)}` : "R$ ••••"}
                      </p>
                      <Badge variant={daysUntil <= 3 ? 'destructive' : daysUntil <= 7 ? 'default' : 'secondary'}>
                        {daysUntil === 0 ? 'Hoje' : 
                         daysUntil === 1 ? 'Amanhã' : `${daysUntil}d`}
                      </Badge>
                    </div>
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}