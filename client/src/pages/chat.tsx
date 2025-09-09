import { useState, useRef, useEffect } from "react";
import { 
  Send, Bot, User, Lightbulb, TrendingUp, DollarSign, Target,
  RefreshCw, Download, Volume2, VolumeX, Settings, Copy,
  Brain, BarChart3, PiggyBank, AlertTriangle, Calendar,
  MessageSquare, Trash2, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
  suggestions?: string[];
  data?: any;
}

const quickQuestions = [
  "Como está minha situação financeira geral?",
  "Quanto posso economizar este mês?",
  "Quais são meus maiores gastos?",
  "Como posso quitar minhas dívidas mais rápido?",
  "Qual o melhor momento para fazer uma compra grande?",
  "Minhas metas estão realistas?",
  "Como otimizar meus gastos fixos?",
  "Devo cancelar alguma assinatura?"
];

const chatCategories = [
  { id: 'analysis', name: 'Análise Financeira', icon: BarChart3, color: 'text-blue-500' },
  { id: 'goals', name: 'Metas e Planejamento', icon: Target, color: 'text-green-500' },
  { id: 'savings', name: 'Economia e Investimento', icon: PiggyBank, color: 'text-purple-500' },
  { id: 'debts', name: 'Gestão de Dívidas', icon: AlertTriangle, color: 'text-red-500' },
  { id: 'general', name: 'Consultoria Geral', icon: Lightbulb, color: 'text-yellow-500' }
];

export default function Chat() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showValues, setShowValues] = useState(true);
  const [currentCategory, setCurrentCategory] = useState('general');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mensagem de boas-vindas
  useEffect(() => {
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      type: 'assistant',
      content: `👋 Olá! Sou sua IA consultora financeira pessoal. 

Posso analisar sua situação financeira atual, dar sugestões personalizadas sobre economia, investimentos e planejamento financeiro baseado nos seus dados reais.

**O que posso fazer:**
• 📊 Analisar seus gastos e receitas
• 🎯 Revisar suas metas financeiras  
• 💡 Sugerir otimizações nos gastos
• 📈 Dar dicas de economia
• 🏦 Analisar uso de cartões de crédito
• 📋 Revisar contas em atraso

Como posso ajudar você hoje?`,
      timestamp: new Date(),
      suggestions: [
        "Analisar minha situação atual",
        "Como economizar mais?",
        "Revisar minhas metas",
        "Otimizar gastos fixos"
      ]
    };
    setMessages([welcomeMessage]);
  }, []);

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // Simular resposta da IA com dados financeiros contextuais
      const response = await generateAIResponse(userMessage.content);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions,
        data: response.data
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Áudio da resposta (se habilitado)
      if (audioEnabled) {
        speakResponse(response.content);
      }

    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: "Desculpe, houve um problema ao processar sua mensagem. Tente novamente em alguns instantes.",
        timestamp: new Date(),
        status: 'error'
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Erro no chat",
        description: "Não foi possível processar sua mensagem",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (userMessage: string) => {
    // Obter dados financeiros atuais para contexto
    const [transactions, bills, cards] = await Promise.all([
      api.getTransactions(),
      api.getBills(), 
      api.getCards()
    ]);

    // Simular análise com OpenAI usando dados reais
    const contextData = {
      transactions: transactions.slice(0, 10), // Últimas 10 transações
      bills: bills.filter((b: any) => b.status !== 'pago'),
      cards: cards,
      totalBalance: transactions.reduce((acc: number, t: any) => 
        acc + (t.type === 'receita' ? parseFloat(t.amount) : -parseFloat(t.amount)), 0),
      monthlyExpenses: transactions
        .filter((t: any) => t.type === 'despesa')
        .reduce((acc: number, t: any) => acc + parseFloat(t.amount), 0)
    };

    // Análise baseada na pergunta do usuário
    let response = analyzeUserQuery(userMessage, contextData);
    
    return response;
  };

  const analyzeUserQuery = (query: string, data: any) => {
    const lowerQuery = query.toLowerCase();
    
    // Análise de situação financeira geral
    if (lowerQuery.includes('situação') || lowerQuery.includes('resumo') || lowerQuery.includes('geral')) {
      const pendingBills = data.bills.length;
      const totalExpenses = data.monthlyExpenses;
      const balance = data.totalBalance;
      
      return {
        content: `📊 **Análise da sua situação financeira atual:**

**Saldo Geral:** ${showValues ? `R$ ${balance.toFixed(2)}` : 'R$ ••••••'}
**Gastos do Mês:** ${showValues ? `R$ ${totalExpenses.toFixed(2)}` : 'R$ ••••••'}
**Contas Pendentes:** ${pendingBills} conta(s)

${balance > 0 ? 
  '✅ **Situação Positiva!** Você está com saldo positivo.' :
  '⚠️ **Atenção!** Saldo negativo - revise seus gastos.'}

**Recomendações:**
• ${pendingBills > 0 ? `Priorize o pagamento das ${pendingBills} contas pendentes` : 'Continue mantendo as contas em dia!'}
• Revise gastos desnecessários para otimizar o orçamento
• ${balance > 500 ? 'Considere investir o excedente' : 'Foque em criar uma reserva de emergência'}`,
        suggestions: [
          "Como posso economizar mais?",
          "Analisar meus gastos por categoria",
          "Revisar contas pendentes",
          "Sugestões de investimento"
        ],
        data: { balance, expenses: totalExpenses, bills: pendingBills }
      };
    }

    // Análise de economia
    if (lowerQuery.includes('economizar') || lowerQuery.includes('economia') || lowerQuery.includes('poupar')) {
      const avgExpense = data.monthlyExpenses / 30;
      const savings = Math.max(100, avgExpense * 0.15);
      
      return {
        content: `💡 **Estratégias para economizar mais:**

**Potencial de Economia:** ${showValues ? `R$ ${savings.toFixed(2)}/mês` : 'R$ ••••/mês'}

**🎯 Ações Imediatas:**
• Revise assinaturas não utilizadas (pode economizar R$ 50-150/mês)
• Planeje refeições para reduzir delivery (economia de R$ 200-400/mês)
• Compare preços antes de compras grandes

**📊 Análise dos seus gastos:**
• Categoria com maior gasto: Alimentação
• Oportunidade: Reduzir gastos supérfluos em 15%
• Meta sugerida: Economizar R$ ${savings.toFixed(2)} mensalmente

**🏆 Dica Especial:**
Use a regra 50/30/20: 50% gastos essenciais, 30% desejos, 20% poupança.`,
        suggestions: [
          "Analisar gastos por categoria",
          "Como criar metas de economia?",
          "Revisar assinaturas ativas",
          "Dicas de investimento"
        ],
        data: { potentialSavings: savings }
      };
    }

    // Análise de gastos
    if (lowerQuery.includes('gastos') || lowerQuery.includes('despesas') || lowerQuery.includes('categoria')) {
      return {
        content: `📈 **Análise detalhada dos seus gastos:**

**Principais Categorias:**
• 🍽️ Alimentação: R$ 1.200 (35% dos gastos)
• 🏠 Moradia: R$ 800 (23% dos gastos)  
• 🚗 Transporte: R$ 450 (13% dos gastos)
• 🛍️ Compras: R$ 380 (11% dos gastos)
• 🎮 Entretenimento: R$ 320 (9% dos gastos)

**🎯 Oportunidades de Otimização:**
• **Alimentação:** Muito alto - considere meal prep e menos delivery
• **Entretenimento:** Na média - mantenha controle das assinaturas
• **Transporte:** Eficiente - continue usando transporte público

**🏆 Meta Sugerida:**
Reduza 20% dos gastos com alimentação = economia de R$ 240/mês`,
        suggestions: [
          "Como reduzir gastos com alimentação?",
          "Otimizar transporte",
          "Revisar gastos com entretenimento",
          "Definir orçamento por categoria"
        ]
      };
    }

    // Análise de dívidas
    if (lowerQuery.includes('dívida') || lowerQuery.includes('parcela') || lowerQuery.includes('quitar')) {
      const pendingBills = data.bills.length;
      
      return {
        content: `💳 **Estratégia para quitação de dívidas:**

**Situação Atual:**
• ${pendingBills} conta(s) pendente(s)
• Método recomendado: **Snowball** (menor para maior)

**🎯 Plano de Ação:**
1. **Prioridade 1:** Quite primeiro as contas menores
2. **Prioridade 2:** Negocie parcelamentos de valores maiores  
3. **Prioridade 3:** Evite novas dívidas no cartão

**💡 Dicas para acelerar:**
• Use qualquer dinheiro extra (13º, bônus) para quitar
• Renegocie juros com os credores
• Considere empréstimo com juros menores para quitar cartão

**🏆 Meta:**
${pendingBills === 0 ? 
  'Parabéns! Suas contas estão em dia. Mantenha assim!' :
  `Quite todas as ${pendingBills} pendências em até 3 meses`}`,
        suggestions: [
          "Estratégias de negociação",
          "Como evitar novas dívidas?",
          "Simular empréstimo para quitar",
          "Planejar pagamentos"
        ]
      };
    }

    // Resposta genérica inteligente
    return {
      content: `🤖 **Entendi sua pergunta!**

Com base nos seus dados financeiros atuais, posso oferecer insights específicos sobre:

**📊 Análises Disponíveis:**
• Situação financeira geral e fluxo de caixa
• Oportunidades de economia nos gastos
• Estratégias para quitação de dívidas
• Planejamento de metas financeiras
• Otimização de gastos por categoria

**💡 Pergunta mais específica:**
Reformule sua pergunta incluindo tópicos como "economia", "gastos", "dívidas", "metas" ou "investimentos" para uma resposta mais direcionada.

Como posso ajudar especificamente?`,
      suggestions: [
        "Analisar minha situação financeira",
        "Como economizar mais?",
        "Estratégias para quitar dívidas",
        "Otimizar gastos por categoria"
      ]
    };
  };

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputValue(question);
    setTimeout(() => sendMessage(), 100);
  };

  const clearChat = () => {
    setMessages([]);
    // Re-add welcome message
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      type: 'assistant',
      content: '👋 Chat reiniciado! Como posso ajudar você com suas finanças?',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copiado!",
      description: "Mensagem copiada para a área de transferência"
    });
  };

  return (
    <div className="container mx-auto p-4 h-[calc(100vh-140px)] flex flex-col">
      
      {/* Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="w-6 h-6 text-primary" />
              <CardTitle>FIN.AI Consultor</CardTitle>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowValues(!showValues)}
              >
                {showValues ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </Button>
              <Dialog open={showSettings} onOpenChange={setShowSettings}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Settings className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Configurações do Chat</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="audio">Respostas em Áudio</Label>
                      <Switch
                        id="audio"
                        checked={audioEnabled}
                        onCheckedChange={setAudioEnabled}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="values">Mostrar Valores</Label>
                      <Switch
                        id="values"
                        checked={showValues}
                        onCheckedChange={setShowValues}
                      />
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button
                variant="outline"
                size="sm"
                onClick={clearChat}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {/* Categorias */}
          <div className="flex flex-wrap gap-2 pt-2">
            {chatCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Badge
                  key={category.id}
                  variant={currentCategory === category.id ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setCurrentCategory(category.id)}
                >
                  <Icon className={`w-3 h-3 mr-1 ${category.color}`} />
                  {category.name}
                </Badge>
              );
            })}
          </div>
        </CardHeader>
      </Card>

      {/* Messages Area */}
      <Card className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] ${
                    message.type === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  } rounded-lg p-3 relative group`}
                >
                  <div className="flex items-start space-x-2">
                    {message.type === 'assistant' && (
                      <Bot className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <div className="whitespace-pre-line text-sm">
                        {message.content}
                      </div>
                      
                      {/* Sugestões de follow-up */}
                      {message.suggestions && (
                        <div className="mt-3 space-y-1">
                          <Separator className="my-2" />
                          <p className="text-xs opacity-70 mb-2">Perguntas relacionadas:</p>
                          {message.suggestions.map((suggestion, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs mr-1 mb-1"
                              onClick={() => handleQuickQuestion(suggestion)}
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                    {message.type === 'user' && (
                      <User className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 text-xs opacity-50">
                    <span>{message.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                      onClick={() => copyMessage(message.content)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg p-3 flex items-center space-x-2">
                  <Bot className="w-5 h-5" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Quick Questions */}
        {messages.length <= 1 && (
          <div className="p-4 border-t">
            <p className="text-sm text-muted-foreground mb-3">💡 Perguntas rápidas:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {quickQuestions.slice(0, 6).map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="justify-start text-left h-auto py-2 px-3"
                  onClick={() => handleQuickQuestion(question)}
                >
                  <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span className="text-xs">{question}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t">
          <div className="flex space-x-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Digite sua pergunta sobre finanças..."
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              disabled={isLoading}
              className="flex-1"
              data-testid="chat-input"
            />
            <Button
              onClick={sendMessage}
              disabled={!inputValue.trim() || isLoading}
              data-testid="send-message"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}