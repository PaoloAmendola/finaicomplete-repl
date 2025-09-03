import { useState, useMemo } from "react";
import { 
  Target, TrendingUp, Calculator, BarChart3, Download, Upload, Eye, EyeOff,
  Plus, Play, Pause, Settings, Brain, AlertTriangle, Lightbulb, Award,
  Calendar, DollarSign, PiggyBank, Home, Car, Plane, GraduationCap,
  Smartphone, Music, Coffee, Fuel, ShoppingCart, Utensils, MapPin, Clock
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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar } from 'recharts';

// Mock data para metas
const mockMetas = [
  {
    id: 1,
    titulo: "Viagem Europa",
    valorAlvo: 8000,
    valorAtual: 3200,
    dataLimite: new Date('2024-12-31'),
    categoria: "Viagem",
    icon: Plane,
    status: "atrasado"
  },
  {
    id: 2,
    titulo: "Entrada Casa Própria",
    valorAlvo: 50000,
    valorAtual: 12000,
    dataLimite: new Date('2025-06-30'),
    categoria: "Casa",
    icon: Home,
    status: "no_prazo"
  },
  {
    id: 3,
    titulo: "Carro Novo",
    valorAlvo: 25000,
    valorAtual: 8500,
    dataLimite: new Date('2025-03-31'),
    categoria: "Carro",
    icon: Car,
    status: "no_prazo"
  }
];

// Mock data para projeções
const projecaoData = [
  { mes: 'Jan', receitas: 4500, despesas: 3200, saldo: 1300, acumulado: 1300 },
  { mes: 'Fev', receitas: 4500, despesas: 3400, saldo: 1100, acumulado: 2400 },
  { mes: 'Mar', receitas: 4500, despesas: 3800, saldo: 700, acumulado: 3100 },
  { mes: 'Abr', receitas: 4500, despesas: 3600, saldo: 900, acumulado: 4000 },
  { mes: 'Mai', receitas: 4500, despesas: 3900, saldo: 600, acumulado: 4600 },
  { mes: 'Jun', receitas: 4500, despesas: 4200, saldo: 300, acumulado: 4900 },
  { mes: 'Jul', receitas: 4500, despesas: 3700, saldo: 800, acumulado: 5700 },
  { mes: 'Ago', receitas: 4500, despesas: 3500, saldo: 1000, acumulado: 6700 },
  { mes: 'Set', receitas: 4500, despesas: 3300, saldo: 1200, acumulado: 7900 },
  { mes: 'Out', receitas: 4500, despesas: 4800, saldo: -300, acumulado: 7600 },
  { mes: 'Nov', receitas: 4500, despesas: 3400, saldo: 1100, acumulado: 8700 },
  { mes: 'Dez', receitas: 6000, despesas: 5200, saldo: 800, acumulado: 9500 }
];

// Mock data para analytics
const analyticsData = {
  fluxoCaixa: [
    { mes: 'Jan', receitas: 4500, despesas: 3200 },
    { mes: 'Fev', receitas: 4500, despesas: 3400 },
    { mes: 'Mar', receitas: 4500, despesas: 3800 },
    { mes: 'Abr', receitas: 4500, despesas: 3600 },
    { mes: 'Mai', receitas: 4500, despesas: 3900 },
    { mes: 'Jun', receitas: 4500, despesas: 4200 }
  ],
  categorias: [
    { name: 'Alimentação', value: 1200, color: '#ff6b6b' },
    { name: 'Transporte', value: 800, color: '#4a9eff' },
    { name: 'Moradia', value: 1800, color: '#ffeb3b' },
    { name: 'Saúde', value: 300, color: '#00ff88' },
    { name: 'Entretenimento', value: 400, color: '#ff9500' },
    { name: 'Outros', value: 200, color: '#8b5cf6' }
  ],
  kpis: {
    receitaMedia: 4500,
    despesaMedia: 3650,
    economiaMedia: 850,
    variacao: 12.5
  }
};

export default function Planning() {
  const { toast } = useToast();
  const [showValues, setShowValues] = useState(true);
  const [activeTab, setActiveTab] = useState("metas");
  const [showNewMetaModal, setShowNewMetaModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedMeta, setSelectedMeta] = useState<any>(null);
  
  // Estados do simulador
  const [salario, setSalario] = useState([4500]);
  const [rendaExtra, setRendaExtra] = useState([500]);
  const [alimentacao, setAlimentacao] = useState([600]);
  const [transporte, setTransporte] = useState([200]);
  const [lazer, setLazer] = useState([300]);
  const [compras, setCompras] = useState([250]);
  const [netflix, setNetflix] = useState(true);
  const [spotify, setSpotify] = useState(true);
  const [amazonPrime, setAmazonPrime] = useState(false);
  const [cenarioPredefinido, setCenarioPredefinido] = useState("atual");

  // Cálculos das metas
  const metasCalculadas = useMemo(() => {
    return mockMetas.map(meta => {
      const hoje = new Date();
      const mesesRestantes = Math.max(1, Math.ceil((meta.dataLimite.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24 * 30)));
      const valorRestante = meta.valorAlvo - meta.valorAtual;
      const economiaNecessaria = valorRestante / mesesRestantes;
      const percentualAtual = (meta.valorAtual / meta.valorAlvo) * 100;
      const progressoEsperado = ((hoje.getTime() - new Date('2024-01-01').getTime()) / (meta.dataLimite.getTime() - new Date('2024-01-01').getTime())) * 100;
      
      return {
        ...meta,
        mesesRestantes,
        valorRestante,
        economiaNecessaria,
        percentualAtual,
        status: percentualAtual >= progressoEsperado ? 'no_prazo' : 'atrasado'
      };
    });
  }, []);

  // Resumo das metas
  const resumoMetas = useMemo(() => {
    const ativas = metasCalculadas.filter(m => m.percentualAtual < 100).length;
    const concluidas = metasCalculadas.filter(m => m.percentualAtual >= 100).length;
    const progressoMedio = metasCalculadas.reduce((acc, m) => acc + m.percentualAtual, 0) / metasCalculadas.length;
    const economiaMensal = metasCalculadas.reduce((acc, m) => acc + m.economiaNecessaria, 0);
    
    return { ativas, concluidas, progressoMedio, economiaMensal };
  }, [metasCalculadas]);

  // Cálculos do simulador
  const resultadoSimulacao = useMemo(() => {
    const receitaTotal = salario[0] + rendaExtra[0];
    const despesasVariaveis = alimentacao[0] + transporte[0] + lazer[0] + compras[0];
    const assinaturas = (netflix ? 40 : 0) + (spotify ? 17 : 0) + (amazonPrime ? 15 : 0);
    const custosFixos = 1200; // Aluguel + contas
    const despesaTotal = despesasVariaveis + assinaturas + custosFixos;
    const economiaMensal = receitaTotal - despesaTotal;
    const saldoEm6Meses = economiaMensal * 6;
    
    return {
      receitaTotal,
      despesaTotal,
      economiaMensal,
      saldoEm6Meses,
      despesasVariaveis,
      assinaturas,
      custosFixos
    };
  }, [salario, rendaExtra, alimentacao, transporte, lazer, compras, netflix, spotify, amazonPrime]);

  // Aplicar cenários pré-definidos
  const aplicarCenario = (cenario: string) => {
    switch (cenario) {
      case "economico":
        setAlimentacao([480]); // -20%
        setTransporte([160]); // -20%
        setLazer([240]); // -20%
        setCompras([200]); // -20%
        setNetflix(false);
        setSpotify(false);
        break;
      case "foco_metas":
        setAlimentacao([500]);
        setTransporte([150]);
        setLazer([200]);
        setCompras([150]);
        setRendaExtra([800]);
        break;
      case "emergencia":
        setAlimentacao([400]);
        setTransporte([100]);
        setLazer([100]);
        setCompras([100]);
        setNetflix(false);
        setSpotify(false);
        setAmazonPrime(false);
        break;
      default: // atual
        setAlimentacao([600]);
        setTransporte([200]);
        setLazer([300]);
        setCompras([250]);
        setNetflix(true);
        setSpotify(true);
        setAmazonPrime(false);
    }
    setCenarioPredefinido(cenario);
  };

  const handleNewMeta = () => {
    toast({
      title: "Nova meta criada",
      description: "Meta adicionada com sucesso ao seu planejamento",
    });
    setShowNewMetaModal(false);
  };

  const handleExportReport = () => {
    toast({
      title: "Relatório exportado",
      description: "PDF gerado com suas análises financeiras",
    });
  };

  return (
    <div className="page-content space-y-4">
      {/* Header moderno e profissional */}
      <div className="flex items-center justify-between p-4 bg-background border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planejamento</h1>
          <p className="text-sm text-muted-foreground mt-1">Metas e análises financeiras</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowUploadModal(true)}
            data-testid="upload-data"
          >
            <Upload className="w-4 h-4" />
            <span className="ml-2 hidden sm:inline">Importar</span>
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExportReport}
            data-testid="export-report"
          >
            <Download className="w-4 h-4" />
            <span className="ml-2 hidden sm:inline">Exportar</span>
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowValues(!showValues)}
            data-testid="toggle-values-visibility"
          >
            {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Navegação moderna */}
      <div className="px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 h-10">
            <TabsTrigger value="metas" className="text-sm">Metas</TabsTrigger>
            <TabsTrigger value="projecoes" className="text-sm">Projeções</TabsTrigger>
            <TabsTrigger value="simulador" className="text-sm">Simulador</TabsTrigger>
            <TabsTrigger value="analytics" className="text-sm">Análises</TabsTrigger>
          </TabsList>

        {/* Tab Metas Financeiras */}
        <TabsContent value="metas" className="space-y-6">
          {/* Overview das Metas */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5" />
                <span>Overview das Metas</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mobile-grid-2 mb-4">
                <div className="bg-info/10 p-4 rounded-lg border border-info/20">
                  <p className="text-sm text-muted-foreground">Metas Ativas</p>
                  <p className="text-3xl font-bold text-info">{resumoMetas.ativas}</p>
                </div>
                <div className="bg-success/10 p-4 rounded-lg border border-success/20">
                  <p className="text-sm text-muted-foreground">Metas Concluídas</p>
                  <p className="text-3xl font-bold text-success">{resumoMetas.concluidas}</p>
                </div>
              </div>
              
              <div className="mobile-grid-2">
                <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                  <p className="text-sm text-muted-foreground">Progresso Médio</p>
                  <p className="text-2xl font-bold text-primary">{resumoMetas.progressoMedio.toFixed(1)}%</p>
                </div>
                <div className="bg-warning/10 p-4 rounded-lg border border-warning/20">
                  <p className="text-sm text-muted-foreground">Economia Necessária</p>
                  <p className="text-xl font-bold text-warning">
                    {showValues ? `R$ ${resumoMetas.economiaMensal.toFixed(0)}` : "R$ ••••"}
                  </p>
                  <p className="text-xs text-muted-foreground">por mês</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Metas */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Suas Metas</h3>
            <Button onClick={() => setShowNewMetaModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Meta
            </Button>
          </div>

          <div className="space-y-4">
            {metasCalculadas.map((meta) => {
              const Icon = meta.icon;
              const circumference = 2 * Math.PI * 45; // raio 45
              const strokeDasharray = circumference;
              const strokeDashoffset = circumference - (meta.percentualAtual / 100) * circumference;
              
              return (
                <Card key={meta.id} className="border-l-4 border-l-primary" data-testid={`goal-${meta.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      {/* Progress Ring */}
                      <div className="relative">
                        <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-muted-foreground/20"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="45"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            className={meta.status === 'atrasado' ? 'text-warning' : 'text-success'}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                      </div>

                      {/* Informações da Meta */}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-lg font-semibold">{meta.titulo}</h4>
                          <Badge variant={meta.status === 'atrasado' ? "destructive" : "default"}>
                            {meta.status === 'atrasado' ? `Atrasado em R$ ${(meta.valorRestante - (meta.economiaNecessaria * meta.mesesRestantes)).toFixed(0)}` : 'No ritmo certo'}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {meta.dataLimite.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-muted-foreground">Valor Alvo</p>
                            <p className="font-bold">
                              {showValues ? `R$ ${meta.valorAlvo.toLocaleString('pt-BR')}` : "R$ ••••••"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Valor Atual</p>
                            <p className="font-bold text-success">
                              {showValues ? `R$ ${meta.valorAtual.toLocaleString('pt-BR')} (${meta.percentualAtual.toFixed(1)}%)` : "R$ •••••• (••%)"}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Meses Restantes</p>
                            <p className="font-bold">{meta.mesesRestantes} meses</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Economia Necessária</p>
                            <p className="font-bold text-warning">
                              {showValues ? `R$ ${meta.economiaNecessaria.toFixed(0)}/mês` : "R$ •••/mês"}
                            </p>
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Settings className="w-4 h-4 mr-1" />
                            Ajustar Meta
                          </Button>
                          <Button variant="outline" size="sm">
                            <BarChart3 className="w-4 h-4 mr-1" />
                            Ver Detalhes
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Tab Projeções */}
        <TabsContent value="projecoes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Projeção 12 Meses</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={projecaoData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`R$ ${value}`, '']} />
                    <Legend />
                    <Line type="monotone" dataKey="receitas" stroke="#00ff88" strokeWidth={2} name="Receitas" />
                    <Line type="monotone" dataKey="despesas" stroke="#ff6b6b" strokeWidth={2} name="Despesas" />
                    <Line type="monotone" dataKey="saldo" stroke="#4a9eff" strokeWidth={2} name="Saldo Líquido" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Tabela Mensal Detalhada */}
          <Card>
            <CardHeader>
              <CardTitle>Detalhamento Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {projecaoData.slice(0, 6).map((mes, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <h4 className="font-semibold text-lg mb-3">{mes.mes}/2024</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">├─ Receitas:</span>
                        <span className="text-success font-medium">R$ {mes.receitas.toLocaleString('pt-BR')} (salário + freelances)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">├─ Custos fixos:</span>
                        <span className="text-danger">R$ 1.200 (aluguel + contas)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">├─ Parcelas cartão:</span>
                        <span className="text-warning">R$ 523 (iPhone + notebook)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">├─ Gastos variáveis:</span>
                        <span>R$ {(mes.despesas - 1200 - 523).toLocaleString('pt-BR')} (média histórica)</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-bold">
                        <span>└─ SALDO LÍQUIDO:</span>
                        <span className={mes.saldo >= 0 ? 'text-success' : 'text-danger'}>
                          R$ {mes.saldo.toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-primary">
                        <span>└─ ACUMULADO:</span>
                        <span>R$ {mes.acumulado.toLocaleString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alertas Preditivos */}
          <Card className="border-warning/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="w-5 h-5" />
                <span>Alertas Preditivos</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 p-3 bg-danger/10 rounded-lg border border-danger/20">
                  <AlertTriangle className="w-5 h-5 text-danger" />
                  <span className="text-sm">⚠️ Outubro vai ter saldo negativo (-R$ 340)</span>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-info/10 rounded-lg border border-info/20">
                  <Lightbulb className="w-5 h-5 text-info" />
                  <span className="text-sm">💡 Dezembro: pico de gastos (fim de ano + 13º)</span>
                </div>
                <div className="flex items-center space-x-2 p-3 bg-success/10 rounded-lg border border-success/20">
                  <Target className="w-5 h-5 text-success" />
                  <span className="text-sm">🎯 Abril: mês ideal para compra grande</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Simulador */}
        <TabsContent value="simulador" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calculator className="w-5 h-5" />
                <span>Simulador "E Se"</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Cenários Pré-definidos */}
                <div className="space-y-2">
                  <Label>Cenários Pré-definidos</Label>
                  <div className="flex space-x-2">
                    <Button 
                      variant={cenarioPredefinido === "atual" ? "default" : "outline"} 
                      size="sm"
                      onClick={() => aplicarCenario("atual")}
                    >
                      Atual
                    </Button>
                    <Button 
                      variant={cenarioPredefinido === "economico" ? "default" : "outline"} 
                      size="sm"
                      onClick={() => aplicarCenario("economico")}
                    >
                      Modo Econômico
                    </Button>
                    <Button 
                      variant={cenarioPredefinido === "foco_metas" ? "default" : "outline"} 
                      size="sm"
                      onClick={() => aplicarCenario("foco_metas")}
                    >
                      Foco Metas
                    </Button>
                    <Button 
                      variant={cenarioPredefinido === "emergencia" ? "default" : "outline"} 
                      size="sm"
                      onClick={() => aplicarCenario("emergencia")}
                    >
                      Emergência
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Receitas */}
                <div className="space-y-4">
                  <h4 className="font-semibold">RECEITAS</h4>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label>Salário: R$ {salario[0].toLocaleString('pt-BR')}</Label>
                      <span className="text-sm text-muted-foreground">R$ 2.000 - R$ 8.000</span>
                    </div>
                    <Slider
                      value={salario}
                      onValueChange={setSalario}
                      min={2000}
                      max={8000}
                      step={100}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label>Renda Extra: R$ {rendaExtra[0].toLocaleString('pt-BR')}</Label>
                      <span className="text-sm text-muted-foreground">R$ 0 - R$ 2.000</span>
                    </div>
                    <Slider
                      value={rendaExtra}
                      onValueChange={setRendaExtra}
                      min={0}
                      max={2000}
                      step={50}
                      className="w-full"
                    />
                  </div>
                </div>

                <Separator />

                {/* Despesas por Categoria */}
                <div className="space-y-4">
                  <h4 className="font-semibold">DESPESAS POR CATEGORIA</h4>
                  
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="flex items-center space-x-2">
                          <Utensils className="w-4 h-4" />
                          <span>Alimentação: R$ {alimentacao[0].toLocaleString('pt-BR')}</span>
                        </Label>
                        <span className="text-sm text-muted-foreground">R$ 0 - R$ 1.200</span>
                      </div>
                      <Slider
                        value={alimentacao}
                        onValueChange={setAlimentacao}
                        min={0}
                        max={1200}
                        step={50}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="flex items-center space-x-2">
                          <Car className="w-4 h-4" />
                          <span>Transporte: R$ {transporte[0].toLocaleString('pt-BR')}</span>
                        </Label>
                        <span className="text-sm text-muted-foreground">R$ 0 - R$ 500</span>
                      </div>
                      <Slider
                        value={transporte}
                        onValueChange={setTransporte}
                        min={0}
                        max={500}
                        step={25}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="flex items-center space-x-2">
                          <Coffee className="w-4 h-4" />
                          <span>Lazer: R$ {lazer[0].toLocaleString('pt-BR')}</span>
                        </Label>
                        <span className="text-sm text-muted-foreground">R$ 0 - R$ 600</span>
                      </div>
                      <Slider
                        value={lazer}
                        onValueChange={setLazer}
                        min={0}
                        max={600}
                        step={25}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="flex items-center space-x-2">
                          <ShoppingCart className="w-4 h-4" />
                          <span>Compras: R$ {compras[0].toLocaleString('pt-BR')}</span>
                        </Label>
                        <span className="text-sm text-muted-foreground">R$ 0 - R$ 500</span>
                      </div>
                      <Slider
                        value={compras}
                        onValueChange={setCompras}
                        min={0}
                        max={500}
                        step={25}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Assinaturas */}
                <div className="space-y-4">
                  <h4 className="font-semibold">ASSINATURAS</h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={netflix} 
                          onCheckedChange={setNetflix}
                          id="netflix"
                        />
                        <Label htmlFor="netflix">Netflix</Label>
                      </div>
                      <span className="text-sm font-medium">R$ 40/mês</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={spotify} 
                          onCheckedChange={setSpotify}
                          id="spotify"
                        />
                        <Label htmlFor="spotify">Spotify</Label>
                      </div>
                      <span className="text-sm font-medium">R$ 17/mês</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Switch 
                          checked={amazonPrime} 
                          onCheckedChange={setAmazonPrime}
                          id="amazon"
                        />
                        <Label htmlFor="amazon">Amazon Prime</Label>
                      </div>
                      <span className="text-sm font-medium">R$ 15/mês</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resultado da Simulação */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Resultado da Simulação</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="mobile-grid-2 gap-4">
                  <div className="bg-success/10 p-4 rounded-lg border border-success/20">
                    <p className="text-sm text-muted-foreground">Economia Mensal</p>
                    <p className="text-2xl font-bold text-success">
                      +R$ {resultadoSimulacao.economiaMensal.toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                    <p className="text-sm text-muted-foreground">Saldo em 6 Meses</p>
                    <p className="text-xl font-bold text-primary">
                      R$ {resultadoSimulacao.saldoEm6Meses.toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Impacto nas Metas</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between p-2 bg-info/10 rounded">
                      <span className="text-sm">Viagem Europa:</span>
                      <span className="text-sm font-medium text-success">2 meses mais cedo</span>
                    </div>
                    <div className="flex justify-between p-2 bg-info/10 rounded">
                      <span className="text-sm">Casa própria:</span>
                      <span className="text-sm font-medium text-success">R$ 1.380 a mais poupado</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Insights da IA</h4>
                  <div className="space-y-2">
                    <div className="flex items-start space-x-2 p-3 bg-info/10 rounded-lg">
                      <Lightbulb className="w-4 h-4 text-info mt-0.5" />
                      <span className="text-sm">Cortando delivery (R$ 140/mês), você atinge a meta de viagem 2 meses antes</span>
                    </div>
                    <div className="flex items-start space-x-2 p-3 bg-warning/10 rounded-lg">
                      <AlertTriangle className="w-4 h-4 text-warning mt-0.5" />
                      <span className="text-sm">Aumentando renda em R$ 500, elimina risco de outubro negativo</span>
                    </div>
                    <div className="flex items-start space-x-2 p-3 bg-success/10 rounded-lg">
                      <Award className="w-4 h-4 text-success mt-0.5" />
                      <span className="text-sm">Cancelando 3 assinaturas, economiza R$ 924/ano</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Analytics */}
        <TabsContent value="analytics" className="space-y-6">
          {/* Métricas Principais */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>Métricas Principais</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mobile-grid-2 gap-4">
                <div className="bg-success/10 p-4 rounded-lg border border-success/20">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Receita Média</p>
                      <p className="text-2xl font-bold text-success">
                        R$ {analyticsData.kpis.receitaMedia.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-success" />
                  </div>
                  <p className="text-xs text-success mt-1">↗ +{analyticsData.kpis.variacao}% vs mês anterior</p>
                </div>

                <div className="bg-danger/10 p-4 rounded-lg border border-danger/20">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Despesa Média</p>
                      <p className="text-2xl font-bold text-danger">
                        R$ {analyticsData.kpis.despesaMedia.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-danger" />
                  </div>
                  <p className="text-xs text-success mt-1">↘ -2.1% vs mês anterior</p>
                </div>

                <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Economia Média</p>
                      <p className="text-2xl font-bold text-primary">
                        R$ {analyticsData.kpis.economiaMedia.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <PiggyBank className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-xs text-success mt-1">↗ +18.8% vs mês anterior</p>
                </div>

                <div className="bg-info/10 p-4 rounded-lg border border-info/20">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Taxa Poupança</p>
                      <p className="text-2xl font-bold text-info">18.9%</p>
                    </div>
                    <Target className="w-8 h-8 text-info" />
                  </div>
                  <p className="text-xs text-success mt-1">🎯 Meta: 20%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fluxo de Caixa */}
          <Card>
            <CardHeader>
              <CardTitle>Fluxo de Caixa - Últimos 6 Meses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData.fluxoCaixa}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`R$ ${value}`, '']} />
                    <Area type="monotone" dataKey="receitas" stackId="1" stroke="#00ff88" fill="#00ff88" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="despesas" stackId="2" stroke="#ff6b6b" fill="#ff6b6b" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Distribuição por Categorias */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categorias</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analyticsData.categorias}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {analyticsData.categorias.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`R$ ${value}`, '']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Insights Automáticos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2 p-3 bg-warning/10 rounded-lg">
                    <TrendingUp className="w-4 h-4 text-warning mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Gastos com delivery aumentaram 40%</p>
                      <p className="text-xs text-muted-foreground">vs mês anterior</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2 p-3 bg-success/10 rounded-lg">
                    <Calendar className="w-4 h-4 text-success mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Você economiza mais quando recebe no dia 5</p>
                      <p className="text-xs text-muted-foreground">Padrão identificado</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2 p-3 bg-info/10 rounded-lg">
                    <Car className="w-4 h-4 text-info mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Categoria transporte: tendência de alta</p>
                      <p className="text-xs text-muted-foreground">+15% últimos 3 meses</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2 p-3 bg-primary/10 rounded-lg">
                    <Target className="w-4 h-4 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Meta de poupança: 95% atingida</p>
                      <p className="text-xs text-muted-foreground">Excelente desempenho!</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Comparações Temporais */}
          <Card>
            <CardHeader>
              <CardTitle>Comparações Temporais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.fluxoCaixa}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`R$ ${value}`, '']} />
                    <Bar dataKey="receitas" fill="#00ff88" name="Este Ano" />
                    <Bar dataKey="despesas" fill="#ff6b6b" name="Ano Anterior" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>

      {/* Modal Nova Meta */}
      <Dialog open={showNewMetaModal} onOpenChange={setShowNewMetaModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Criar Nova Meta</DialogTitle>
            <DialogDescription>
              Defina uma nova meta financeira para acompanhar seu progresso de poupança.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="titulo">Título da Meta</Label>
              <Input id="titulo" placeholder="Ex: Viagem para Europa" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="valor">Valor Alvo</Label>
              <Input id="valor" type="number" placeholder="Ex: 8000" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="data">Data Limite</Label>
              <Input id="data" type="date" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoria">Categoria</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viagem">Viagem</SelectItem>
                  <SelectItem value="casa">Casa</SelectItem>
                  <SelectItem value="carro">Carro</SelectItem>
                  <SelectItem value="educacao">Educação</SelectItem>
                  <SelectItem value="emergencia">Reserva de Emergência</SelectItem>
                  <SelectItem value="investimento">Investimento</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="valor_atual">Valor Já Poupado (opcional)</Label>
              <Input id="valor_atual" type="number" placeholder="Ex: 1500" />
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleNewMeta} className="flex-1">
                Criar Meta
              </Button>
              <Button variant="outline" onClick={() => setShowNewMetaModal(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Upload Melhorado */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Sistema de Upload Inteligente</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center p-8 border-2 border-dashed border-primary/20 rounded-lg">
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">Arraste seus extratos aqui</p>
              <p className="text-sm text-muted-foreground">
                PDF, JPG, PNG • Processamento OCR automático
              </p>
              <Button className="mt-4">Selecionar Arquivos</Button>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Tipos Suportados</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center space-x-2 p-2 bg-info/10 rounded">
                  <span>📄</span>
                  <span>Extrato bancário</span>
                </div>
                <div className="flex items-center space-x-2 p-2 bg-info/10 rounded">
                  <span>💳</span>
                  <span>Fatura cartão</span>
                </div>
                <div className="flex items-center space-x-2 p-2 bg-info/10 rounded">
                  <span>🏦</span>
                  <span>Extrato conta corrente</span>
                </div>
                <div className="flex items-center space-x-2 p-2 bg-info/10 rounded">
                  <span>📱</span>
                  <span>Comprovantes PIX/TED</span>
                </div>
              </div>
            </div>

            <Button variant="outline" onClick={() => setShowUploadModal(false)} className="w-full">
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}