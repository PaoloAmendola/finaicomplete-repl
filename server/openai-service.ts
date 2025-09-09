import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

interface FinancialContext {
  transactions: any[];
  bills: any[];
  cards: any[];
  totalBalance: number;
  monthlyExpenses: number;
}

export async function analyzeFinancialMessage(
  userMessage: string, 
  context: FinancialContext
): Promise<{
  content: string;
  suggestions: string[];
  data?: any;
}> {
  try {
    const systemPrompt = `Você é um consultor financeiro IA especializado em finanças pessoais brasileiras. 

CONTEXTO FINANCEIRO DO USUÁRIO:
- Saldo atual: R$ ${context.totalBalance.toFixed(2)}
- Gastos mensais: R$ ${context.monthlyExpenses.toFixed(2)}
- Contas pendentes: ${context.bills.length}
- Total de transações: ${context.transactions.length}

PRINCIPAIS CATEGORIAS DE GASTOS:
${context.transactions.slice(0, 5).map(t => `- ${t.description}: R$ ${t.amount}`).join('\n')}

INSTRUÇÕES:
1. Forneça análises práticas e acionáveis baseadas nos dados reais
2. Use emojis e formatação markdown para clareza
3. Seja específico com números quando relevante
4. Inclua recomendações personalizadas
5. Mantenha tom amigável mas profissional
6. Foque em economia, investimento e planejamento
7. Sempre termine com 3-4 sugestões de perguntas relacionadas

Responda à pergunta do usuário com base no contexto financeiro fornecido:`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user", 
          content: userMessage
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      content: result.response || "Desculpe, não consegui processar sua pergunta adequadamente.",
      suggestions: result.suggestions || [
        "Como está minha situação financeira?",
        "Dicas para economizar mais?",
        "Analisar meus gastos",
        "Estratégias de investimento"
      ],
      data: result.data || {}
    };

  } catch (error) {
    console.error("Erro ao processar com OpenAI:", error);
    
    // Fallback para resposta simulada
    return generateFallbackResponse(userMessage, context);
  }
}

function generateFallbackResponse(userMessage: string, context: FinancialContext) {
  const lowerQuery = userMessage.toLowerCase();
  
  // Análise básica baseada em palavras-chave
  if (lowerQuery.includes('situação') || lowerQuery.includes('resumo')) {
    const status = context.totalBalance > 0 ? 'positiva' : 'atenção necessária';
    
    return {
      content: `📊 **Resumo da sua situação financeira:**

**Saldo Atual:** R$ ${context.totalBalance.toFixed(2)}
**Status:** ${status}
**Gastos Mensais:** R$ ${context.monthlyExpenses.toFixed(2)}
**Contas Pendentes:** ${context.bills.length}

${context.totalBalance > 0 ? 
  '✅ Você está com saldo positivo! Continue mantendo o controle.' :
  '⚠️ Saldo negativo. Revise seus gastos e priorize pagamentos pendentes.'}

**Próximos Passos:**
• ${context.bills.length > 0 ? 'Quite as contas pendentes prioritariamente' : 'Mantenha as contas em dia'}
• Analise categorias de maior gasto
• ${context.totalBalance > 500 ? 'Considere investir o excedente' : 'Foque em criar reserva de emergência'}`,
      suggestions: [
        "Como economizar mais?",
        "Analisar gastos por categoria", 
        "Estratégias para quitar dívidas",
        "Dicas de investimento"
      ]
    };
  }
  
  if (lowerQuery.includes('economizar') || lowerQuery.includes('economia')) {
    const potentialSavings = Math.max(100, context.monthlyExpenses * 0.15);
    
    return {
      content: `💡 **Estratégias para economizar:**

**Potencial de Economia:** R$ ${potentialSavings.toFixed(2)}/mês

**🎯 Ações Imediatas:**
• Revise assinaturas não utilizadas
• Planeje refeições para reduzir delivery
• Compare preços antes de compras
• Use transporte público quando possível

**📊 Análise dos Gastos:**
• Foque nas categorias de maior valor
• Meta: reduzir 15% dos gastos supérfluos
• Regra 50/30/20: essenciais/desejos/poupança

**🏆 Dica Especial:**
Automatize sua poupança - separe um valor fixo todo mês antes dos gastos.`,
      suggestions: [
        "Analisar gastos por categoria",
        "Como criar metas de poupança?",
        "Revisar assinaturas ativas", 
        "Investimentos para iniciantes"
      ]
    };
  }
  
  // Resposta genérica
  return {
    content: `🤖 **Assistente Financeiro IA**

Entendi sua pergunta sobre "${userMessage}".

Com base nos seus dados:
• **Saldo:** R$ ${context.totalBalance.toFixed(2)}
• **Gastos Mensais:** R$ ${context.monthlyExpenses.toFixed(2)}
• **Contas Pendentes:** ${context.bills.length}

Para uma análise mais específica, refaça sua pergunta incluindo termos como:
• "situação financeira" para resumo geral
• "economizar" para dicas de economia
• "gastos" para análise de categorias  
• "investir" para sugestões de investimento

Como posso ajudar especificamente?`,
    suggestions: [
      "Analisar minha situação financeira",
      "Como economizar mais?",
      "Revisar meus gastos",
      "Estratégias de investimento"
    ]
  };
}

export default {
  analyzeFinancialMessage
};