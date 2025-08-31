import { useState, useEffect, useContext, createContext, useCallback } from "react";
import { 
  Bell, X, AlertTriangle, Info, Lightbulb, Clock, CheckCircle2, 
  Settings, Filter, Search, CreditCard, DollarSign, TrendingDown,
  TrendingUp, Calendar, Target, Zap, Brain, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { mockTransactions, mockCartoes } from "@/data/mock-data";

// Tipos
export interface Notification {
  id: string;
  type: 'critical' | 'important' | 'informative';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  category: 'bills' | 'limits' | 'budget' | 'goals' | 'patterns' | 'opportunities';
  priority: number;
  actions?: Array<{
    label: string;
    action: string;
    params?: any;
  }>;
  metadata?: {
    amount?: number;
    account?: string;
    category?: string;
    goalId?: string;
  };
}

export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  condition: {
    type: 'amount' | 'date' | 'category' | 'pattern' | 'limit';
    operator: 'greater' | 'less' | 'equals' | 'contains';
    value: string | number;
    category?: string;
  };
  action: {
    type: 'notify' | 'alert' | 'email' | 'block';
    severity: 'critical' | 'important' | 'informative';
    message: string;
  };
  triggers: number;
  lastTriggered?: Date;
}

export interface NotificationSettings {
  enableCritical: boolean;
  enableImportant: boolean;
  enableInformative: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
  frequency: 'immediate' | 'hourly' | 'daily';
  sensitivity: 'low' | 'medium' | 'high';
}

// Context
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings;
  automationRules: AutomationRule[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  updateSettings: (settings: Partial<NotificationSettings>) => void;
  addAutomationRule: (rule: Omit<AutomationRule, 'id'>) => void;
  updateAutomationRule: (id: string, rule: Partial<AutomationRule>) => void;
  deleteAutomationRule: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Hook para usar o contexto
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

// Sistema de Automações
class AutomationEngine {
  private notifications: Notification[] = [];
  private addNotificationCallback?: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;

  constructor(addNotificationFn?: (notification: Omit<Notification, 'id' | 'timestamp'>) => void) {
    this.addNotificationCallback = addNotificationFn;
  }

  // Verificar contas vencidas
  checkOverdueBills() {
    const hoje = new Date();
    const contasVencidas = [
      { nome: 'Conta de Energia', valor: 189, diasAtraso: 3 },
      { nome: 'Internet Claro', valor: 89, diasAtraso: 1 }
    ];

    contasVencidas.forEach(conta => {
      if (conta.diasAtraso >= 3) {
        this.addNotification({
          type: 'critical',
          title: 'Conta Crítica em Atraso',
          message: `${conta.nome} vencida há ${conta.diasAtraso} dias: R$ ${conta.valor}`,
          read: false,
          category: 'bills',
          priority: 1,
          actions: [
            { label: 'Pagar Agora', action: 'pay_bill', params: { billId: conta.nome } },
            { label: 'Negociar', action: 'negotiate', params: { billId: conta.nome } }
          ],
          metadata: { amount: conta.valor }
        });
      }
    });
  }

  // Verificar limites de cartão
  checkCreditLimits() {
    mockCartoes.forEach(cartao => {
      const limiteUsado = cartao.limite_total - cartao.limite_disponivel;
      const utilizacao = (limiteUsado / cartao.limite_total) * 100;
      
      if (utilizacao >= 95) {
        this.addNotification({
          type: 'critical',
          title: 'Cartão no Limite Crítico',
          message: `${cartao.nome}: ${utilizacao.toFixed(0)}% do limite usado (R$ ${limiteUsado.toFixed(2)})`,
          read: false,
          category: 'limits',
          priority: 1,
          actions: [
            { label: 'Ver Fatura', action: 'view_statement' },
            { label: 'Aumentar Limite', action: 'increase_limit' }
          ],
          metadata: { amount: limiteUsado, account: cartao.nome }
        });
      } else if (utilizacao >= 80) {
        this.addNotification({
          type: 'important',
          title: 'Limite de Cartão Alto',
          message: `${cartao.nome}: ${utilizacao.toFixed(0)}% do limite usado. Cuidado com novos gastos.`,
          read: false,
          category: 'limits',
          priority: 2,
          metadata: { amount: limiteUsado, account: cartao.nome }
        });
      }
    });
  }

  // Verificar orçamento por categoria
  checkBudgetOverruns() {
    const orcamentos = {
      'Alimentação': 1000,
      'Transporte': 400,
      'Entretenimento': 300
    };

    Object.entries(orcamentos).forEach(([categoria, limite]) => {
      const gastoAtual = mockTransactions
        .filter(t => t.category === categoria && t.type === 'expense')
        .reduce((acc, t) => acc + Math.abs(parseFloat(t.amount)), 0);

      const percentual = (gastoAtual / limite) * 100;

      if (percentual >= 120) {
        this.addNotification({
          type: 'critical',
          title: 'Orçamento Estourado',
          message: `${categoria}: R$ ${gastoAtual.toFixed(2)} (+${(percentual - 100).toFixed(0)}% do orçamento)`,
          read: false,
          category: 'budget',
          priority: 1,
          actions: [
            { label: 'Analisar Gastos', action: 'analyze_category', params: { category: categoria } },
            { label: 'Ajustar Orçamento', action: 'adjust_budget', params: { category: categoria } }
          ],
          metadata: { amount: gastoAtual, category: categoria }
        });
      } else if (percentual >= 80) {
        this.addNotification({
          type: 'important',
          title: 'Orçamento em Alerta',
          message: `${categoria}: ${percentual.toFixed(0)}% do orçamento usado (R$ ${gastoAtual.toFixed(2)} de R$ ${limite})`,
          read: false,
          category: 'budget',
          priority: 2,
          metadata: { amount: gastoAtual, category: categoria }
        });
      }
    });
  }

  // Detectar padrões anômalos
  detectAnomalies() {
    // Simular detecção de gastos incomuns
    const gastosRecentes = mockTransactions
      .filter(t => t.type === 'expense')
      .slice(0, 10);

    const mediaGastos = gastosRecentes.reduce((acc, t) => acc + Math.abs(parseFloat(t.amount)), 0) / gastosRecentes.length;

    gastosRecentes.forEach(transacao => {
      const valor = Math.abs(parseFloat(transacao.amount));
      if (valor > mediaGastos * 3) {
        this.addNotification({
          type: 'important',
          title: 'Gasto Anômalo Detectado',
          message: `${transacao.description}: R$ ${valor.toFixed(2)} (${((valor / mediaGastos - 1) * 100).toFixed(0)}% acima da média)`,
          read: false,
          category: 'patterns',
          priority: 2,
          actions: [
            { label: 'Confirmar Gasto', action: 'confirm_transaction' },
            { label: 'Reportar Erro', action: 'report_error' }
          ],
          metadata: { amount: valor, category: transacao.category }
        });
      }
    });

    // Padrões de dia da semana
    this.addNotification({
      type: 'informative',
      title: 'Padrão Identificado',
      message: 'Você gasta 40% mais às sextas-feiras. Considerou definir um limite para esse dia?',
      read: false,
      category: 'patterns',
      priority: 3,
      actions: [
        { label: 'Configurar Limite', action: 'set_daily_limit' },
        { label: 'Ver Análise', action: 'view_pattern_analysis' }
      ]
    });
  }

  // Detectar oportunidades
  detectOpportunities() {
    this.addNotification({
      type: 'informative',
      title: 'Oportunidade de Economia',
      message: '3 assinaturas não foram usadas nos últimos 30 dias: Netflix, Spotify Premium, Adobe (Total: R$ 97/mês)',
      read: false,
      category: 'opportunities',
      priority: 3,
      actions: [
        { label: 'Cancelar Assinaturas', action: 'cancel_subscriptions' },
        { label: 'Analisar Uso', action: 'analyze_usage' }
      ],
      metadata: { amount: 97 }
    });

    this.addNotification({
      type: 'informative',
      title: 'Meta Acelerada Possível',
      message: 'Com sua economia atual, você pode atingir a meta "Viagem Europa" 2 meses antes do prazo!',
      read: false,
      category: 'goals',
      priority: 3,
      actions: [
        { label: 'Ver Projeção', action: 'view_goal_projection' },
        { label: 'Acelerar Meta', action: 'accelerate_goal' }
      ]
    });
  }

  // Gerar insights financeiros
  generateInsights() {
    this.addNotification({
      type: 'informative',
      title: 'Insight Financeiro',
      message: 'Você economizou R$ 234 vs mês passado! Alimentação (-15%) e Transporte (-8%) foram os destaques.',
      read: false,
      category: 'patterns',
      priority: 3,
      metadata: { amount: 234 }
    });
  }

  // Adicionar notificação através do callback
  private addNotification(notification: Omit<Notification, 'id' | 'timestamp'>) {
    if (this.addNotificationCallback) {
      this.addNotificationCallback(notification);
    }
  }

  // Executar todas as verificações
  runAllChecks() {
    this.checkOverdueBills();
    this.checkCreditLimits();
    this.checkBudgetOverruns();
    this.detectAnomalies();
    this.detectOpportunities();
    this.generateInsights();
  }
}

// Provider do Context
export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    enableCritical: true,
    enableImportant: true,
    enableInformative: true,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    frequency: 'immediate',
    sensitivity: 'medium'
  });
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([
    {
      id: '1',
      name: 'Limite de Alimentação',
      enabled: true,
      condition: {
        type: 'amount',
        operator: 'greater',
        value: 800,
        category: 'Alimentação'
      },
      action: {
        type: 'notify',
        severity: 'important',
        message: 'Orçamento de alimentação atingindo limite'
      },
      triggers: 0
    },
    {
      id: '2',
      name: 'Cartão Alto Uso',
      enabled: true,
      condition: {
        type: 'limit',
        operator: 'greater',
        value: 85
      },
      action: {
        type: 'alert',
        severity: 'critical',
        message: 'Cartão de crédito com uso muito alto'
      },
      triggers: 3,
      lastTriggered: new Date('2024-11-10')
    }
  ]);

  // Criar instância do motor de automação
  const automationEngine = new AutomationEngine((notification) => {
    addNotification(notification);
  });

  // Funções do contexto
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date()
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Toast para notificações críticas
    if (notification.type === 'critical') {
      toast({
        title: notification.title,
        description: notification.message,
        variant: "destructive"
      });
    }
  }, [toast]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const addAutomationRule = useCallback((rule: Omit<AutomationRule, 'id'>) => {
    const newRule: AutomationRule = {
      ...rule,
      id: Date.now().toString()
    };
    setAutomationRules(prev => [...prev, newRule]);
  }, []);

  const updateAutomationRule = useCallback((id: string, updates: Partial<AutomationRule>) => {
    setAutomationRules(prev =>
      prev.map(rule => rule.id === id ? { ...rule, ...updates } : rule)
    );
  }, []);

  const deleteAutomationRule = useCallback((id: string) => {
    setAutomationRules(prev => prev.filter(rule => rule.id !== id));
  }, []);

  // Simulação de jobs em background
  useEffect(() => {
    // Job inicial para popular notificações
    setTimeout(() => {
      automationEngine.runAllChecks();
    }, 2000);

    // Job periódico (a cada 30 segundos para demonstração)
    const interval = setInterval(() => {
      // Simular verificações periódicas
      if (Math.random() > 0.7) { // 30% de chance
        automationEngine.checkCreditLimits();
      }
      if (Math.random() > 0.8) { // 20% de chance  
        automationEngine.checkBudgetOverruns();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Calcular notificações não lidas
  const unreadCount = notifications.filter(n => !n.read).length;

  const contextValue: NotificationContextType = {
    notifications,
    unreadCount,
    settings,
    automationRules,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    addAutomationRule,
    updateAutomationRule,
    deleteAutomationRule
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
}

// Componente Notification Center
export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('notifications');
  const [filter, setFilter] = useState<'all' | 'critical' | 'important' | 'informative'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleCondition, setNewRuleCondition] = useState({
    type: 'amount' as const,
    operator: 'greater' as const,
    value: '',
    category: ''
  });
  const [newRuleAction, setNewRuleAction] = useState({
    type: 'notify' as const,
    severity: 'important' as const,
    message: ''
  });

  const {
    notifications,
    unreadCount,
    settings,
    automationRules,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    addAutomationRule,
    updateAutomationRule,
    deleteAutomationRule
  } = useNotifications();

  // Filtrar notificações
  const filteredNotifications = notifications.filter(notification => {
    const matchesFilter = filter === 'all' || notification.type === filter;
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Função para obter ícone da notificação
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-danger" />;
      case 'important': return <Info className="w-4 h-4 text-warning" />;
      case 'informative': return <Lightbulb className="w-4 h-4 text-info" />;
    }
  };

  // Função para obter cor da badge
  const getBadgeVariant = (type: Notification['type']) => {
    switch (type) {
      case 'critical': return 'destructive';
      case 'important': return 'secondary';
      case 'informative': return 'outline';
    }
  };

  // Criar nova regra
  const handleCreateRule = () => {
    if (newRuleName && newRuleCondition.value && newRuleAction.message) {
      addAutomationRule({
        name: newRuleName,
        enabled: true,
        condition: {
          ...newRuleCondition,
          value: newRuleCondition.type === 'amount' ? parseFloat(newRuleCondition.value) : newRuleCondition.value
        },
        action: newRuleAction,
        triggers: 0
      });
      
      // Reset form
      setNewRuleName('');
      setNewRuleCondition({
        type: 'amount',
        operator: 'greater',
        value: '',
        category: ''
      });
      setNewRuleAction({
        type: 'notify',
        severity: 'important',
        message: ''
      });
    }
  };

  // Badge do sino no header
  if (!isOpen) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(true)}
          className="relative"
          data-testid="notification-bell"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 w-5 h-5 text-xs flex items-center justify-center p-0"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-4xl h-[90vh] p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5" />
              <span>Central de Notificações</span>
              {unreadCount > 0 && (
                <Badge variant="destructive">{unreadCount} não lidas</Badge>
              )}
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                Marcar Todas como Lidas
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogTitle>
          <DialogDescription>
            Gerencie suas notificações, automações e configurações de alerta.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col h-full">
          <TabsList className="grid w-full grid-cols-3 mx-4 mt-2">
            <TabsTrigger value="notifications">Notificações</TabsTrigger>
            <TabsTrigger value="automations">Automações</TabsTrigger>
            <TabsTrigger value="settings">Configurações</TabsTrigger>
          </TabsList>

          <TabsContent value="notifications" className="flex-1 flex flex-col p-4">
            {/* Filtros */}
            <div className="flex space-x-2 mb-4">
              <div className="flex-1">
                <Input
                  placeholder="Buscar notificações..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full"
                />
              </div>
              <Select value={filter} onValueChange={(value: any) => setFilter(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="critical">🚨 Críticas</SelectItem>
                  <SelectItem value="important">⚠️ Importantes</SelectItem>
                  <SelectItem value="informative">💡 Informativas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Lista de Notificações */}
            <div className="flex-1 overflow-y-auto space-y-3">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma notificação encontrada</p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`cursor-pointer transition-all ${
                      !notification.read ? 'border-primary/50 bg-primary/5' : ''
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{notification.title}</h4>
                            <div className="flex items-center space-x-2">
                              <Badge variant={getBadgeVariant(notification.type)}>
                                {notification.type === 'critical' ? '🚨 Crítico' :
                                 notification.type === 'important' ? '⚠️ Importante' : '💡 Info'}
                              </Badge>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full"></div>
                              )}
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">
                              {notification.timestamp.toLocaleString('pt-BR')}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notification.id);
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>

                          {/* Ações da notificação */}
                          {notification.actions && notification.actions.length > 0 && (
                            <div className="flex space-x-2 pt-2">
                              {notification.actions.map((action, index) => (
                                <Button
                                  key={index}
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Aqui implementaria as ações
                                  }}
                                >
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="automations" className="flex-1 flex flex-col p-4">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Regras Ativas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {automationRules.map((rule) => (
                      <div key={rule.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Switch
                            checked={rule.enabled}
                            onCheckedChange={(checked) => updateAutomationRule(rule.id, { enabled: checked })}
                          />
                          <div>
                            <p className="font-medium">{rule.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {rule.triggers} disparos • Última: {rule.lastTriggered?.toLocaleDateString('pt-BR') || 'Nunca'}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteAutomationRule(rule.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Criar Nova Regra */}
              <Card>
                <CardHeader>
                  <CardTitle>Criar Nova Regra IF/THEN</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Nome da Regra</Label>
                    <Input
                      value={newRuleName}
                      onChange={(e) => setNewRuleName(e.target.value)}
                      placeholder="Ex: Limite Entretenimento"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label>Condição</Label>
                      <Select
                        value={newRuleCondition.type}
                        onValueChange={(value: any) => setNewRuleCondition(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="amount">Valor</SelectItem>
                          <SelectItem value="category">Categoria</SelectItem>
                          <SelectItem value="limit">Limite %</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Operador</Label>
                      <Select
                        value={newRuleCondition.operator}
                        onValueChange={(value: any) => setNewRuleCondition(prev => ({ ...prev, operator: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="greater">Maior que</SelectItem>
                          <SelectItem value="less">Menor que</SelectItem>
                          <SelectItem value="equals">Igual a</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Valor</Label>
                      <Input
                        value={newRuleCondition.value}
                        onChange={(e) => setNewRuleCondition(prev => ({ ...prev, value: e.target.value }))}
                        placeholder="Ex: 500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Severidade</Label>
                      <Select
                        value={newRuleAction.severity}
                        onValueChange={(value: any) => setNewRuleAction(prev => ({ ...prev, severity: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="critical">🚨 Crítico</SelectItem>
                          <SelectItem value="important">⚠️ Importante</SelectItem>
                          <SelectItem value="informative">💡 Informativo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Ação</Label>
                      <Select
                        value={newRuleAction.type}
                        onValueChange={(value: any) => setNewRuleAction(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="notify">Notificar</SelectItem>
                          <SelectItem value="alert">Alertar</SelectItem>
                          <SelectItem value="block">Bloquear</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Mensagem</Label>
                    <Input
                      value={newRuleAction.message}
                      onChange={(e) => setNewRuleAction(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Ex: Orçamento de entretenimento excedido"
                    />
                  </div>

                  <Button onClick={handleCreateRule} className="w-full">
                    <Zap className="w-4 h-4 mr-2" />
                    Criar Regra de Automação
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="flex-1 p-4">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Configurações de Notificação</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Notificações Críticas</Label>
                    <Switch
                      checked={settings.enableCritical}
                      onCheckedChange={(checked) => updateSettings({ enableCritical: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Notificações Importantes</Label>
                    <Switch
                      checked={settings.enableImportant}
                      onCheckedChange={(checked) => updateSettings({ enableImportant: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Notificações Informativas</Label>
                    <Switch
                      checked={settings.enableInformative}
                      onCheckedChange={(checked) => updateSettings({ enableInformative: checked })}
                    />
                  </div>

                  <Separator />

                  <div>
                    <Label>Frequência de Verificação</Label>
                    <Select
                      value={settings.frequency}
                      onValueChange={(value: any) => updateSettings({ frequency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="immediate">Imediata</SelectItem>
                        <SelectItem value="hourly">A cada hora</SelectItem>
                        <SelectItem value="daily">Diária</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Sensibilidade dos Alertas</Label>
                    <Select
                      value={settings.sensitivity}
                      onValueChange={(value: any) => updateSettings({ sensitivity: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Baixa</SelectItem>
                        <SelectItem value="medium">Média</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}