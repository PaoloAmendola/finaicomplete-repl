import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface FinancialAnalysisRequest {
  userMessage: string;
  financialData: {
    currentBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    transactions: any[];
    bills: any[];
    goals: any[];
    creditCards: any[];
  };
}

export interface AIResponse {
  message: string;
  suggestions?: string[];
  actions?: Array<{
    label: string;
    action: string;
    params?: any;
  }>;
  insights?: string[];
  confidence: number;
}

export class FinancialAI {
  async analyzeFinances(request: FinancialAnalysisRequest): Promise<AIResponse> {
    try {
      const systemPrompt = `Você é um assistente financeiro especializado em finanças pessoais brasileiras. 

Dados financeiros do usuário:
- Saldo atual: R$ ${request.financialData.currentBalance.toLocaleString('pt-BR')}
- Receita mensal: R$ ${request.financialData.monthlyIncome.toLocaleString('pt-BR')}
- Gastos mensais: R$ ${request.financialData.monthlyExpenses.toLocaleString('pt-BR')}
- ${request.financialData.transactions.length} transações recentes
- ${request.financialData.bills.length} contas
- ${request.financialData.goals.length} metas financeiras
- ${request.financialData.creditCards.length} cartões de crédito

Instruções:
1. Responda em português brasileiro
2. Use linguagem amigável e acessível
3. Forneça conselhos práticos baseados nos dados
4. Inclua insights específicos quando relevante
5. Sugira ações concretas quando apropriado
6. Responda com JSON no formato: { "message": string, "suggestions": string[], "insights": string[], "actions": object[] }

Analise a pergunta do usuário e forneça uma resposta completa e útil.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: request.userMessage }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_completion_tokens: 1000
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        message: aiResponse.message || "Desculpe, não consegui processar sua pergunta adequadamente.",
        suggestions: aiResponse.suggestions || [],
        insights: aiResponse.insights || [],
        actions: aiResponse.actions || [],
        confidence: 0.9
      };
    } catch (error) {
      console.error('Erro na análise financeira:', error);
      return {
        message: "Desculpe, estou enfrentando dificuldades técnicas. Tente novamente em alguns instantes.",
        suggestions: ["Como está meu mês?", "Quanto posso gastar hoje?", "Ver minhas metas"],
        insights: [],
        actions: [],
        confidence: 0
      };
    }
  }

  async analyzeSpendingCapacity(amount: number, financialData: any): Promise<AIResponse> {
    try {
      const systemPrompt = `Você é um especialista em orçamento pessoal. Analise se o usuário pode gastar o valor solicitado.

Dados financiais:
- Saldo atual: R$ ${financialData.currentBalance.toLocaleString('pt-BR')}
- Receita mensal: R$ ${financialData.monthlyIncome.toLocaleString('pt-BR')}
- Gastos mensais: R$ ${financialData.monthlyExpenses.toLocaleString('pt-BR')}
- Valor solicitado: R$ ${amount.toLocaleString('pt-BR')}

Responda com JSON: { "message": string, "canSpend": boolean, "impact": "low"|"medium"|"high", "suggestions": string[] }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Posso gastar R$ ${amount.toFixed(2)}?` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.5,
        max_completion_tokens: 500
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        message: aiResponse.message || `Analisando o valor de R$ ${amount.toFixed(2)}...`,
        suggestions: aiResponse.suggestions || [],
        insights: [],
        actions: [],
        confidence: 0.95
      };
    } catch (error) {
      console.error('Erro na análise de capacidade de gasto:', error);
      
      // Fallback para análise básica
      const available = financialData.currentBalance - 500; // Reserve R$ 500
      const dailyBudget = (financialData.monthlyIncome - financialData.monthlyExpenses) / 30;
      
      if (amount <= dailyBudget) {
        return {
          message: `Sim! R$ ${amount.toFixed(2)} está dentro do seu orçamento diário de R$ ${dailyBudget.toFixed(2)}.`,
          suggestions: ["Considere categoria para o gasto", "Verifique se é realmente necessário"],
          insights: [],
          actions: [],
          confidence: 0.7
        };
      } else {
        return {
          message: `R$ ${amount.toFixed(2)} excede seu orçamento diário. Considere se é realmente necessário.`,
          suggestions: ["Avalie se é gasto essencial", "Use cartão se necessário"],
          insights: [],
          actions: [],
          confidence: 0.7
        };
      }
    }
  }

  async generateMonthlyInsight(financialData: any): Promise<AIResponse> {
    try {
      const systemPrompt = `Você é um analista financeiro. Gere insights sobre a situação financeira mensal do usuário.

Dados:
- Saldo: R$ ${financialData.currentBalance.toLocaleString('pt-BR')}
- Receita: R$ ${financialData.monthlyIncome.toLocaleString('pt-BR')}
- Gastos: R$ ${financialData.monthlyExpenses.toLocaleString('pt-BR')}
- Taxa de economia: ${(((financialData.monthlyIncome - financialData.monthlyExpenses) / financialData.monthlyIncome) * 100).toFixed(1)}%

Responda com JSON: { "message": string, "insights": string[], "suggestions": string[] }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Como está minha situação financeira este mês?" }
        ],
        response_format: { type: "json_object" },
        temperature: 0.6,
        max_completion_tokens: 600
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        message: aiResponse.message || "Sua situação financeira está sendo analisada...",
        suggestions: aiResponse.suggestions || [],
        insights: aiResponse.insights || [],
        actions: [],
        confidence: 0.9
      };
    } catch (error) {
      console.error('Erro na geração de insights:', error);
      
      const savingsRate = ((financialData.monthlyIncome - financialData.monthlyExpenses) / financialData.monthlyIncome) * 100;
      
      return {
        message: `Este mês você economizou ${savingsRate.toFixed(1)}% da sua renda. ${savingsRate > 20 ? 'Excelente controle!' : 'Há espaço para melhorar.'}`,
        insights: [
          `Taxa de economia: ${savingsRate.toFixed(1)}% (recomendado: 20%)`,
          `Sobra mensal: R$ ${(financialData.monthlyIncome - financialData.monthlyExpenses).toLocaleString('pt-BR')}`
        ],
        suggestions: savingsRate < 20 ? [
          "Analise gastos desnecessários",
          "Considere aumentar sua renda"
        ] : [
          "Continue assim!",
          "Considere investir a sobra"
        ],
        actions: [],
        confidence: 0.8
      };
    }
  }
}

export const financialAI = new FinancialAI();