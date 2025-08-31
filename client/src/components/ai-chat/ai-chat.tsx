import { useState, useRef, useEffect, useMemo } from "react";
import { 
  MessageCircle, X, Send, Mic, Camera, Zap, Brain, 
  Volume2, VolumeX, Maximize2, Minimize2, Upload, 
  Check, CheckCheck, Clock, User, Bot, Lightbulb, 
  TrendingUp, AlertTriangle, Target, DollarSign,
  PiggyBank, CreditCard, Calendar, Settings, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { mockTransactions, mockCartoes } from "@/data/mock-data";

// Tipos
interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  status: 'sending' | 'sent' | 'read';
  metadata?: {
    type?: 'text' | 'voice' | 'ocr' | 'action';
    action?: string;
    confidence?: number;
    suggestions?: string[];
  };
}

interface AIResponse {
  message: string;
  suggestions?: string[];
  actions?: Array<{
    label: string;
    action: string;
    params?: any;
  }>;
  chart?: any;
  insights?: string[];
}

// IA Engine Mockada
class AIEngine {
  private userPreferences = {
    tone: 'friendly', // casual, professional, friendly
    verbosity: 'medium', // short, medium, detailed
    language: 'pt-BR',
    learningData: {
      frequentCategories: ['Alimentação', 'Transporte', 'Lazer'],
      averageSpending: 3500,
      spendingPatterns: {},
      goals: ['Viagem Europa', 'Casa Própria']
    }
  };

  private financialData = {
    currentBalance: 8543.67,
    monthlyIncome: 4500,
    monthlyExpenses: 3200,
    savings: 15234.89,
    pendingBills: 567.45,
    creditLimit: 12000,
    creditUsed: 3456.78
  };

  // Análise contextual de gastos
  analyzeSpending(category?: string, period: string = 'month') {
    const total = mockTransactions
      .filter((t: any) => !category || t.categoria === category)
      .reduce((acc: number, t: any) => acc + Math.abs(t.valor), 0);

    const average = total / 30; // Média diária
    const lastMonth = total * 0.85; // Simula mês anterior
    const trend = ((total - lastMonth) / lastMonth) * 100;

    return {
      total,
      average,
      trend,
      comparison: trend > 10 ? 'high' : trend < -10 ? 'low' : 'normal'
    };
  }

  // Simulação de capacidade de gasto
  analyzeSpendingCapacity(amount: number) {
    const available = this.financialData.currentBalance - this.financialData.pendingBills;
    const monthlyBudget = this.financialData.monthlyIncome - 2800; // Gastos essenciais
    const dailyBudget = monthlyBudget / 30;

    if (amount <= dailyBudget) {
      return {
        canSpend: true,
        message: `Sim! R$ ${amount.toFixed(2)} está dentro do seu orçamento diário de R$ ${dailyBudget.toFixed(2)}.`,
        impact: 'low',
        suggestions: ['Considere categoria para o gasto', 'Verifique se é realmente necessário']
      };
    } else if (amount <= available) {
      return {
        canSpend: true,
        message: `Você pode gastar R$ ${amount.toFixed(2)}, mas isso excede seu orçamento diário.`,
        impact: 'medium',
        suggestions: ['Considere se é gasto essencial', 'Pode impactar suas metas']
      };
    } else {
      return {
        canSpend: false,
        message: `R$ ${amount.toFixed(2)} excede seu saldo disponível de R$ ${available.toFixed(2)}.`,
        impact: 'high',
        suggestions: ['Use cartão de crédito se necessário', 'Considere adiar o gasto']
      };
    }
  }

  // Geração de insights mensais
  generateMonthlyInsight() {
    const spending = this.analyzeSpending();
    const savingsRate = (this.financialData.savings / this.financialData.monthlyIncome) * 100;
    
    return {
      message: `Este mês você gastou R$ ${spending.total.toFixed(2)}, que é ${Math.abs(spending.trend).toFixed(1)}% ${spending.trend > 0 ? 'mais' : 'menos'} que o mês passado.`,
      insights: [
        `Taxa de economia: ${savingsRate.toFixed(1)}% (meta: 20%)`,
        `Categoria que mais cresceu: Alimentação (+15%)`,
        `Você está ${spending.comparison === 'high' ? 'acima' : 'dentro'} do seu padrão normal`
      ],
      suggestions: spending.comparison === 'high' ? [
        'Considere revisar gastos com delivery',
        'Analise assinaturas não utilizadas'
      ] : [
        'Excelente controle financeiro!',
        'Considere aumentar investimentos'
      ]
    };
  }

  // Análise de metas
  analyzeGoalProgress(goalName?: string) {
    const goals = [
      { name: 'Viagem Europa', target: 8000, current: 3200, deadline: new Date('2024-12-31') },
      { name: 'Casa Própria', target: 50000, current: 12000, deadline: new Date('2025-06-30') }
    ];

    const goal = goalName ? goals.find(g => g.name.toLowerCase().includes(goalName.toLowerCase())) : goals[0];
    
    if (!goal) {
      return {
        message: "Não encontrei essa meta. Suas metas ativas são: " + goals.map(g => g.name).join(', '),
        suggestions: goals.map(g => `Analisar ${g.name}`)
      };
    }

    const progress = (goal.current / goal.target) * 100;
    const remaining = goal.target - goal.current;
    const monthsLeft = Math.ceil((goal.deadline.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30));
    const monthlyNeeded = remaining / monthsLeft;

    return {
      message: `${goal.name}: ${progress.toFixed(1)}% concluído. Faltam R$ ${remaining.toLocaleString('pt-BR')} em ${monthsLeft} meses.`,
      insights: [
        `Economia necessária: R$ ${monthlyNeeded.toFixed(0)}/mês`,
        `Progresso: ${goal.current.toLocaleString('pt-BR')} de ${goal.target.toLocaleString('pt-BR')}`,
        `Status: ${progress >= 50 ? 'No caminho certo' : 'Precisa acelerar'}`
      ],
      suggestions: progress < 50 ? [
        'Considere aumentar economia mensal',
        'Analise onde cortar gastos'
      ] : [
        'Mantenha o ritmo atual',
        'Considere aplicações que rendem mais'
      ]
    };
  }

  // Processamento de comandos de ação
  parseActionCommand(text: string) {
    const lowerText = text.toLowerCase();
    
    // Adicionar transação
    if (lowerText.includes('adicionar') || lowerText.includes('gastei')) {
      const valueMatch = text.match(/(\d+(?:[,\.]\d{2})?)/);
      const value = valueMatch ? parseFloat(valueMatch[1].replace(',', '.')) : null;
      
      let category = 'Outros';
      if (lowerText.includes('almoço') || lowerText.includes('comida') || lowerText.includes('mercado')) {
        category = 'Alimentação';
      } else if (lowerText.includes('uber') || lowerText.includes('transporte')) {
        category = 'Transporte';
      } else if (lowerText.includes('cinema') || lowerText.includes('lazer')) {
        category = 'Entretenimento';
      }

      return {
        action: 'add_transaction',
        params: { value, category, description: text },
        message: `Entendi! Você quer adicionar um gasto de R$ ${value?.toFixed(2)} na categoria ${category}. Confirma?`,
        confirmAction: true
      };
    }

    // Criar meta
    if (lowerText.includes('criar meta') || lowerText.includes('nova meta')) {
      const valueMatch = text.match(/(\d+(?:\.\d{3})*)/);
      const value = valueMatch ? parseInt(valueMatch[1].replace('.', '')) : null;
      
      return {
        action: 'create_goal',
        params: { target: value, description: text },
        message: `Vou ajudar você a criar uma meta de R$ ${value?.toLocaleString('pt-BR')}. Qual o prazo?`,
        confirmAction: true
      };
    }

    return null;
  }

  // Processamento principal de mensagens
  processMessage(message: string): AIResponse {
    const lowerMessage = message.toLowerCase();

    // Comandos de ação
    const actionCommand = this.parseActionCommand(message);
    if (actionCommand) {
      return {
        message: actionCommand.message,
        actions: actionCommand.confirmAction ? [
          { label: 'Confirmar', action: actionCommand.action, params: actionCommand.params },
          { label: 'Cancelar', action: 'cancel', params: {} }
        ] : []
      };
    }

    // Consultas básicas
    if (lowerMessage.includes('saldo')) {
      return {
        message: `Seu saldo atual é R$ ${this.financialData.currentBalance.toLocaleString('pt-BR')}. Você tem R$ ${this.financialData.pendingBills.toLocaleString('pt-BR')} em contas pendentes.`,
        suggestions: ['Ver extrato completo', 'Analisar gastos do mês', 'Verificar metas']
      };
    }

    // Análise de gastos por categoria
    if (lowerMessage.includes('gastos') && lowerMessage.includes('alimentação')) {
      const analysis = this.analyzeSpending('Alimentação');
      return {
        message: `Você gastou R$ ${analysis.total.toFixed(2)} com alimentação este mês. Isso é ${Math.abs(analysis.trend).toFixed(1)}% ${analysis.trend > 0 ? 'mais' : 'menos'} que o mês passado.`,
        insights: [
          `Média diária: R$ ${analysis.average.toFixed(2)}`,
          `Tendência: ${analysis.comparison === 'high' ? 'Acima do normal' : 'Normal'}`
        ],
        suggestions: analysis.comparison === 'high' ? [
          'Considere cozinhar mais em casa',
          'Analise gastos com delivery'
        ] : ['Parabéns pelo controle!']
      };
    }

    // Capacidade de gasto
    if (lowerMessage.includes('posso gastar')) {
      const valueMatch = message.match(/(\d+(?:[,\.]\d{2})?)/);
      if (valueMatch) {
        const amount = parseFloat(valueMatch[1].replace(',', '.'));
        const analysis = this.analyzeSpendingCapacity(amount);
        return {
          message: analysis.message,
          suggestions: analysis.suggestions
        };
      }
      return {
        message: "Qual valor você quer gastar? Me fale o valor que eu analiso se cabe no seu orçamento.",
        suggestions: ['R$ 50', 'R$ 100', 'R$ 200']
      };
    }

    // Como estou no mês
    if (lowerMessage.includes('como está') || lowerMessage.includes('como estou')) {
      const insight = this.generateMonthlyInsight();
      return {
        message: insight.message,
        insights: insight.insights,
        suggestions: insight.suggestions
      };
    }

    // Análise de metas
    if (lowerMessage.includes('meta')) {
      const goalName = lowerMessage.includes('viagem') ? 'viagem' :
                      lowerMessage.includes('casa') ? 'casa' : undefined;
      const analysis = this.analyzeGoalProgress(goalName);
      return {
        message: analysis.message,
        insights: analysis.insights,
        suggestions: analysis.suggestions
      };
    }

    // Simulações "E se"
    if (lowerMessage.includes('se cortar') || lowerMessage.includes('se economizar')) {
      return {
        message: "Posso simular o impacto de cortar gastos! Com que categoria você quer economizar?",
        suggestions: ['Alimentação', 'Transporte', 'Entretenimento', 'Assinaturas'],
        actions: [
          { label: 'Simular corte 20%', action: 'simulate_cut', params: { percentage: 20 } },
          { label: 'Simular corte R$ 200', action: 'simulate_cut', params: { amount: 200 } }
        ]
      };
    }

    // Projeções
    if (lowerMessage.includes('dezembro') || lowerMessage.includes('futuro')) {
      return {
        message: "Baseado nos seus gastos atuais, em dezembro você deve ter R$ 12.450 em conta. Considerando que dezembro tem gastos extras (13º, presentes), recomendo guardar mais R$ 300/mês.",
        insights: [
          'Receita projetada: R$ 6.000 (13º salário)',
          'Gastos extras estimados: R$ 800',
          'Saldo final projetado: R$ 12.450'
        ],
        suggestions: ['Ver projeção completa', 'Ajustar economia mensal']
      };
    }

    // Resposta padrão inteligente
    return {
      message: "Não entendi completamente, mas posso ajudar com várias coisas! O que você gostaria de saber?",
      suggestions: [
        'Como está meu mês?',
        'Quanto posso gastar hoje?',
        'Como vão minhas metas?',
        'Analisar gastos alimentação'
      ]
    };
  }
}

// Componente principal
export default function AIChat() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Olá! Sou seu assistente financeiro inteligente. Posso ajudar você a analisar gastos, simular cenários e responder dúvidas sobre suas finanças. Como posso ajudar?',
      timestamp: new Date(),
      status: 'read',
      metadata: {
        suggestions: ['Como está meu mês?', 'Quanto posso gastar hoje?', 'Ver minhas metas']
      }
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showOCRModal, setShowOCRModal] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStep, setOcrStep] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiEngine = useMemo(() => new AIEngine(), []);

  // Auto-scroll para última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Simular typing da IA
  const simulateTyping = async (response: AIResponse) => {
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    setIsTyping(false);

    const aiMessage: Message = {
      id: Date.now().toString(),
      type: 'ai',
      content: response.message,
      timestamp: new Date(),
      status: 'read',
      metadata: {
        suggestions: response.suggestions,
        type: 'text'
      }
    };

    setMessages(prev => [...prev, aiMessage]);

    // Adicionar insights como mensagens separadas se existirem
    if (response.insights && Array.isArray(response.insights) && response.insights.length > 0) {
      setTimeout(() => {
        const insightMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'ai',
          content: '💡 **Insights adicionais:**\n\n' + response.insights.join('\n• '),
          timestamp: new Date(),
          status: 'read',
          metadata: { type: 'text' }
        };
        setMessages(prev => [...prev, insightMessage]);
      }, 500);
    }
  };

  // Enviar mensagem
  const sendMessage = async (text: string, type: 'text' | 'voice' | 'ocr' = 'text') => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: text,
      timestamp: new Date(),
      status: 'sending',
      metadata: { type }
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Simular status de mensagem
    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'sent' } : msg
      ));
    }, 500);

    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === userMessage.id ? { ...msg, status: 'read' } : msg
      ));
    }, 1000);

    // Processar resposta da IA
    const response = aiEngine.processMessage(text);
    await simulateTyping(response);
  };

  // Processamento de voz simulado
  const startVoiceRecording = () => {
    setShowVoiceModal(true);
    setIsListening(true);
    setVoiceText('');

    // Simular reconhecimento de voz
    let currentText = '';
    const phrases = [
      'Gastei quarenta e cinco reais',
      ' no mercado',
      ' ontem à tarde'
    ];

    phrases.forEach((phrase, index) => {
      setTimeout(() => {
        currentText += phrase;
        setVoiceText(currentText);
      }, (index + 1) * 1000);
    });

    setTimeout(() => {
      setIsListening(false);
    }, 4000);
  };

  const confirmVoiceMessage = () => {
    sendMessage(voiceText, 'voice');
    setShowVoiceModal(false);
    setVoiceText('');
  };

  // OCR simulado
  const startOCR = () => {
    setShowOCRModal(true);
    setOcrProgress(0);

    const steps = [
      { step: 'Analisando recibo...', progress: 25 },
      { step: 'Extraindo dados...', progress: 50 },
      { step: 'Categorizando...', progress: 75 },
      { step: 'Finalizado!', progress: 100 }
    ];

    steps.forEach((stepData, index) => {
      setTimeout(() => {
        setOcrStep(stepData.step);
        setOcrProgress(stepData.progress);
      }, (index + 1) * 1500);
    });

    setTimeout(() => {
      const ocrResult = "Detectei: Supermercado Extra - R$ 67,89 - Categoria: Alimentação (95% confiança)";
      sendMessage(ocrResult, 'ocr');
      setShowOCRModal(false);
    }, 7000);
  };

  // Sugestões rápidas
  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  // Renderizar mensagem
  const renderMessage = (message: Message) => {
    const isUser = message.type === 'user';
    
    return (
      <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
        <div className={`flex items-start space-x-2 max-w-[80%] ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
          {/* Avatar */}
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isUser ? 'bg-primary' : 'bg-success'
          }`}>
            {isUser ? <User className="w-4 h-4 text-primary-foreground" /> : <Bot className="w-4 h-4 text-success-foreground" />}
          </div>
          
          {/* Mensagem */}
          <div className={`rounded-lg p-3 ${
            isUser 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-secondary border'
          }`}>
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            
            {/* Metadata */}
            <div className="flex items-center justify-between mt-2 text-xs opacity-70">
              <span>{message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
              {isUser && (
                <div className="flex items-center space-x-1">
                  {message.status === 'sending' && <Clock className="w-3 h-3" />}
                  {message.status === 'sent' && <Check className="w-3 h-3" />}
                  {message.status === 'read' && <CheckCheck className="w-3 h-3" />}
                </div>
              )}
            </div>

            {/* Sugestões */}
            {message.metadata?.suggestions && (
              <div className="flex flex-wrap gap-1 mt-2">
                {message.metadata.suggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-xs h-6"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Widget flutuante
  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50"
        data-testid="ai-chat-button"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
    );
  }

  // Modal fullscreen
  if (isFullscreen) {
    return (
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-4xl h-[90vh] p-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-success" />
                <span>Assistente Financeiro IA</span>
                <Badge variant="outline" className="text-xs">Online</Badge>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(false)}
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 flex flex-col h-full">
            {/* Mensagens */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(renderMessage)}
              
              {/* Typing indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center">
                      <Bot className="w-4 h-4 text-success-foreground" />
                    </div>
                    <div className="bg-secondary border rounded-lg p-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={startVoiceRecording}
                  className={isListening ? 'bg-danger text-danger-foreground' : ''}
                >
                  <Mic className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={startOCR}
                >
                  <Camera className="w-4 h-4" />
                </Button>
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Digite sua pergunta..."
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
                  className="flex-1"
                />
                <Button onClick={() => sendMessage(inputText)}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Chat widget compacto
  return (
    <>
      <Card className="fixed bottom-6 right-6 w-80 h-96 shadow-xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b">
          <div className="flex items-center space-x-2">
            <Brain className="w-4 h-4 text-success" />
            <span className="font-medium text-sm">IA Financeira</span>
            <Badge variant="outline" className="text-xs">Online</Badge>
          </div>
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="icon"
              className="w-6 h-6"
              onClick={() => setIsFullscreen(true)}
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-6 h-6"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Mensagens */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.slice(-5).map(renderMessage)}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-full bg-success flex items-center justify-center">
                  <Bot className="w-3 h-3 text-success-foreground" />
                </div>
                <div className="bg-secondary border rounded-lg p-2">
                  <div className="flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input compacto */}
        <div className="border-t p-2">
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7"
              onClick={startVoiceRecording}
            >
              <Mic className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-7 h-7"
              onClick={startOCR}
            >
              <Camera className="w-3 h-3" />
            </Button>
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Digite..."
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
              className="flex-1 h-7 text-xs"
            />
            <Button 
              size="icon" 
              className="w-7 h-7"
              onClick={() => sendMessage(inputText)}
            >
              <Send className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Modal de Voz */}
      <Dialog open={showVoiceModal} onOpenChange={setShowVoiceModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Mic className="w-5 h-5" />
              <span>Reconhecimento de Voz</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center">
              <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
                isListening ? 'bg-danger/20 animate-pulse' : 'bg-success/20'
              }`}>
                <Mic className={`w-10 h-10 ${isListening ? 'text-danger' : 'text-success'}`} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {isListening ? 'Ouvindo...' : 'Processado!'}
              </p>
            </div>

            {voiceText && (
              <div className="p-3 bg-secondary rounded-lg">
                <p className="text-sm">{voiceText}</p>
              </div>
            )}

            <div className="flex space-x-2">
              {!isListening && voiceText ? (
                <>
                  <Button onClick={confirmVoiceMessage} className="flex-1">
                    <Send className="w-4 h-4 mr-2" />
                    Enviar
                  </Button>
                  <Button variant="outline" onClick={() => setShowVoiceModal(false)}>
                    Cancelar
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setShowVoiceModal(false)} className="w-full">
                  Fechar
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal OCR */}
      <Dialog open={showOCRModal} onOpenChange={setShowOCRModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Camera className="w-5 h-5" />
              <span>Análise de Recibo</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-lg bg-gradient-to-br from-primary/20 to-success/20 flex items-center justify-center">
                <Eye className="w-10 h-10 text-primary" />
              </div>
              <p className="mt-2 text-sm font-medium">{ocrStep}</p>
            </div>

            <Progress value={ocrProgress} className="h-2" />

            <div className="space-y-2 text-xs text-muted-foreground">
              <p>✓ Detectando texto no recibo</p>
              <p>✓ Extraindo valor e estabelecimento</p>
              <p>✓ Categorizando automaticamente</p>
              <p>✓ Calculando nível de confiança</p>
            </div>

            <Button variant="outline" onClick={() => setShowOCRModal(false)} className="w-full">
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}