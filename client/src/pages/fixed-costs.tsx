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
      {/* Header moderno com melhor hierarquia */}
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Custos Fixos</h1>
          <p className="text-sm text-muted-foreground mt-1">Gastos recorrentes e assinaturas</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-sm font-medium px-3 py-1">
            {showValues ? `R$ ${analysis.totalFixed.toFixed(2)}` : "R$ ••••••"}/mês
          </Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowValues(!showValues)}
            data-testid="toggle-values-visibility"
          >
            {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="ml-2 hidden sm:inline">{showValues ? 'Ocultar' : 'Mostrar'}</span>
          </Button>
        </div>
      </div>

      {/* Análise Inteligente - Design melhorado */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Resumo Principal */}
        <Card className="lg:col-span-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="w-5 h-5 text-primary" />
              Resumo Financeiro
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* KPIs principais em linha */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Total Mensal</p>
                <p className="text-2xl font-bold text-foreground" data-testid="total-fixed-costs">
                  {showValues ? `R$ ${analysis.totalFixed.toFixed(2)}` : "R$ ••••••"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Anual: {showValues ? `R$ ${analysis.annualCost.toLocaleString('pt-BR')}` : "R$ ••••••"}
                </p>
              </div>
              
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Renda Comprometida</p>
                <p className={`text-2xl font-bold ${
                  analysis.incomePercentage > 70 ? 'text-danger' : 
                  analysis.incomePercentage > 50 ? 'text-warning' : 'text-success'
                }`} data-testid="income-percentage">
                  {analysis.incomePercentage.toFixed(1)}%
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-muted-foreground">Média BR: {analysis.brazilianAverage}%</p>
                  {analysis.incomePercentage < analysis.brazilianAverage ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-warning" />
                  )}
                </div>
              </div>
            </div>

            {/* Barra de progresso melhorada */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Comprometimento da renda</span>
                <span className={analysis.incomePercentage > 65 ? 'text-warning font-medium' : 'text-muted-foreground'}>
                  {analysis.incomePercentage > 65 ? 'Acima do recomendado' : 'Dentro do ideal'}
                </span>
              </div>
              <Progress 
                value={analysis.incomePercentage} 
                className="h-2" 
                max={100}
              />
            </div>

            {analysis.savings > 0 && (
              <div className="flex items-center gap-2 p-3 bg-success/15 border border-success/30 rounded-lg">
                <TrendingDown className="w-4 h-4 text-success" />
                <p className="text-sm font-medium text-success">
                  R$ {analysis.savings.toFixed(2)}/mês economizados com otimizações
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Breakdown por categoria - Compacto */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Por Categoria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-danger/10 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-danger rounded-full"></div>
                <span className="text-sm font-medium">Essenciais</span>
              </div>
              <span className="font-bold text-danger">
                {showValues ? `R$ ${analysis.byCategory.essential.toFixed(2)}` : "R$ •••"}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-warning/10 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-warning rounded-full"></div>
                <span className="text-sm font-medium">Assinaturas</span>
              </div>
              <span className="font-bold text-warning">
                {showValues ? `R$ ${analysis.byCategory.subscription.toFixed(2)}` : "R$ •••"}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-info/10 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-info rounded-full"></div>
                <span className="text-sm font-medium">Serviços</span>
              </div>
              <span className="font-bold text-info">
                {showValues ? `R$ ${analysis.byCategory.service.toFixed(2)}` : "R$ •••"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Oportunidades de Economia - Design compacto */}
      <Card className="border-success/30 bg-gradient-to-br from-success/5 to-success/10">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="w-5 h-5 text-success" />
            Oportunidades de Economia
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {analysis.opportunities.map((opp, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-background/50 border border-success/20 rounded-lg hover:bg-success/5 transition-colors">
              <div className="flex-1">
                <p className="font-medium text-sm">{opp.name}</p>
                <p className="text-xs text-muted-foreground">{opp.action}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-success text-lg">-R$ {opp.potential.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">por mês</p>
              </div>
            </div>
          ))}
          
          <div className="mt-4 p-4 bg-success/15 rounded-lg border border-success/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-success/20 rounded-full flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-success" />
                </div>
                <div>
                  <p className="text-sm font-bold text-success">
                    Potencial: R$ {analysis.opportunities.reduce((sum, opp) => sum + opp.potential, 0).toFixed(2)}/mês
                  </p>
                  <p className="text-xs text-muted-foreground">
                    R$ {(analysis.opportunities.reduce((sum, opp) => sum + opp.potential, 0) * 12).toLocaleString('pt-BR')}/ano
                  </p>
                </div>
              </div>
            </div>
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

      {/* Tabs de Categorização - Design moderno */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <div className="flex items-center justify-between mb-4">
          <TabsList className="grid grid-cols-4 w-auto bg-muted/50">
            <TabsTrigger value="all" className="text-xs font-medium px-3">
              Todos ({mockFixedCosts.length})
            </TabsTrigger>
            <TabsTrigger value="essential" className="text-xs font-medium px-3">
              🏠 Essenciais ({mockFixedCosts.filter(c => c.category === 'essential').length})
            </TabsTrigger>
            <TabsTrigger value="subscription" className="text-xs font-medium px-3">
              📱 Assinaturas ({mockFixedCosts.filter(c => c.category === 'subscription').length})
            </TabsTrigger>
            <TabsTrigger value="service" className="text-xs font-medium px-3">
              🔧 Serviços ({mockFixedCosts.filter(c => c.category === 'service').length})
            </TabsTrigger>
          </TabsList>
          
          <div className="text-sm text-muted-foreground">
            {filteredCosts.length} item{filteredCosts.length !== 1 ? 's' : ''}
          </div>
        </div>

        <TabsContent value={selectedCategory} className="space-y-4">
          {selectedCategory === 'essential' && (
            <div className="bg-danger/5 border border-danger/20 rounded-lg p-3 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-danger/20 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-danger" />
                </div>
                <h3 className="font-bold text-danger text-sm">CUSTOS ESSENCIAIS</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                {((analysis.byCategory.essential / monthlyIncome) * 100).toFixed(1)}% da sua renda comprometida
              </p>
              <p className="text-xs text-danger font-medium">Estes custos não podem ser cortados</p>
            </div>
          )}

          <div className="space-y-3">
            {filteredCosts.map((cost) => {
              const Icon = getIcon(cost.icon);
              const daysUntil = getDaysUntilNextCharge(cost.nextCharge);
              
              return (
                <Card 
                  key={cost.id} 
                  className={`transition-all hover:shadow-md border-l-4 ${
                    cost.category === 'essential' ? 'border-l-danger/60 hover:border-l-danger bg-danger/[0.02]' :
                    cost.category === 'subscription' ? 'border-l-warning/60 hover:border-l-warning bg-warning/[0.02]' : 
                    'border-l-info/60 hover:border-l-info bg-info/[0.02]'
                  } ${cost.status === 'paused' ? 'opacity-60' : ''}`}
                  data-testid={`fixed-cost-${cost.id}`}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      {/* Icon compacto */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        cost.category === 'essential' ? 'bg-danger/15' :
                        cost.category === 'subscription' ? 'bg-warning/15' : 'bg-info/15'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          cost.category === 'essential' ? 'text-danger' :
                          cost.category === 'subscription' ? 'text-warning' : 'text-info'
                        }`} />
                      </div>
                      
                      {/* Conteúdo principal */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm truncate">{cost.name}</h3>
                          <Badge 
                            variant={cost.status === 'active' ? 'default' : cost.status === 'paused' ? 'secondary' : 'destructive'}
                            className="text-xs px-1.5 py-0.5"
                          >
                            {cost.status === 'active' ? 'Ativo' : cost.status === 'paused' ? 'Pausado' : 'Cancelado'}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-lg font-bold">
                            {showValues ? `R$ ${cost.amount.toFixed(2)}` : "R$ ••••"}
                            <span className="text-xs text-muted-foreground font-medium ml-1">/mês</span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Ano: {showValues ? `R$ ${(cost.amount * 12).toLocaleString('pt-BR')}` : "R$ ••••••"}
                          </span>
                        </div>
                        
                        {/* Linha compacta de informações */}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {cost.status === 'active' && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {daysUntil === 0 ? 'Hoje' : daysUntil === 1 ? 'Amanhã' : `${daysUntil}d`}
                            </span>
                          )}
                          
                          {cost.usage && (
                            <span className="truncate">{cost.usage}</span>
                          )}
                          
                          {cost.marketComparison && (
                            <span className="text-warning flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Acima média
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Ações compactas */}
                      <div className="flex gap-1">
                        {cost.canCancel && cost.status === 'active' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() => handleAction(cost.id, 'edit')}
                              data-testid={`edit-cost-${cost.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="h-8 w-8 p-0"
                              onClick={() => handleAction(cost.id, 'pause')}
                              data-testid={`pause-cost-${cost.id}`}
                            >
                              <Pause className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="h-8 w-8 p-0 text-danger hover:text-danger"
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
                            className="h-8 text-xs px-2"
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
                            className="h-8 text-xs px-2"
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