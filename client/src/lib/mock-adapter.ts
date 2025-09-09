/**
 * Mock Adapter - Gerencia dados em memória para desenvolvimento
 * ⚠️ Dados não persistem entre reloads - apenas para prototipagem
 */

import { mockTransactions, mockBills, mockFinancialGoals } from "@/data/mock-data";

// Mock cards para o estado inicial
const mockCards = [
  { id: "1", nome: "Nubank", bandeira: "Mastercard", limite_total: 5000, dia_fechamento: 5, dia_vencimento: 12 },
  { id: "2", nome: "Inter", bandeira: "Visa", limite_total: 3000, dia_fechamento: 3, dia_vencimento: 10 },
  { id: "3", nome: "Itaú", bandeira: "Visa", limite_total: 8000, dia_fechamento: 10, dia_vencimento: 15 }
];

// Estado global em memória
let mockState = {
  transactions: [...mockTransactions],
  cards: [...mockCards],
  bills: [...mockBills], 
  goals: [...mockFinancialGoals],
  installments: [] as any[],
  recurrences: [] as any[],
  costs: [] as any[]
};

// Simular delay de rede
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Tipos para as operações
interface Transaction {
  id?: string;
  tipo: "receita" | "despesa";
  descricao: string;
  categoria: string;
  subcategoria?: string;
  competencia_data: string;
  caixa_data: string;
  valor_total: number;
  juros_multa_valor?: number;
  forma_pagamento: string;
  status: string;
  assinatura_servico_fixo?: boolean;
  categoria_especial?: string;
  recorrente?: boolean;
  recorrencia_id?: string;
  cartao_id?: string;
  group_id?: string;
  parcelas_qtd?: number;
  juros_ao_mes_percent?: number;
  tags?: string[];
}

interface Goal {
  id?: string;
  titulo: string;
  valor_objetivo: number;
  valor_inicial?: number;
  data_meta: string;
  categoria_meta: string;
}

interface Card {
  id?: string;
  nome: string;
  bandeira: string;
  limite_total: number;
  dia_fechamento: number;
  dia_vencimento: number;
}

interface Installment {
  id?: string;
  transaction_master_id: string;
  parcela_num: number;
  parcelas_qtd: number;
  valor_parcela: number;
  vencimento: string;
  status: string;
}

export const mockAPI = {
  // === TRANSAÇÕES ===
  async createTransaction(data: Transaction) {
    await delay();
    
    const transactionStatus = data.status || "a_pagar";
    
    const newTransaction = {
      id: Date.now().toString(),
      description: data.descricao,
      amount: data.valor_total.toString(),
      category: data.categoria,
      type: data.tipo === "receita" ? "income" : "expense",
      account: "Conta Principal",
      date: new Date(data.caixa_data),
      createdAt: new Date(),
      // IMPORTANTE: Preservar status original
      status: transactionStatus,
      dueDate: data.caixa_data, // Data de vencimento
      competencyDate: data.competencia_data, // Data de competência
      paymentMethod: data.forma_pagamento,
      // Campos para controle de pagamento
      isPaid: transactionStatus === "pago",
      isScheduled: transactionStatus === "agendado",
      isPending: transactionStatus === "a_pagar",
      // Campos extras do formulário (sem duplicar status)
      descricao: data.descricao,
      categoria: data.categoria,
      subcategoria: data.subcategoria,
      competencia_data: data.competencia_data,
      caixa_data: data.caixa_data,
      valor_total: data.valor_total,
      juros_multa_valor: data.juros_multa_valor,
      forma_pagamento: data.forma_pagamento,
      assinatura_servico_fixo: data.assinatura_servico_fixo,
      categoria_especial: data.categoria_especial,
      recorrente: data.recorrente,
      recorrencia_id: data.recorrencia_id,
      cartao_id: data.cartao_id,
      parcelas_qtd: data.parcelas_qtd,
      juros_ao_mes_percent: data.juros_ao_mes_percent,
      tags: data.tags || []
    };
    
    mockState.transactions.push(newTransaction);
    
    // Se for parcelado, criar parcelas
    if (data.forma_pagamento === "cartao_credito" && data.group_id) {
      // Lógica de parcelas será implementada quando necessário
    }
    
    // Se for recorrente, criar regra
    if (data.recorrente) {
      // Lógica de recorrência será implementada quando necessário
    }
    
    // Se for assinatura, adicionar aos custos
    if (data.assinatura_servico_fixo) {
      const newCost = {
        id: Date.now().toString(),
        transaction_id: newTransaction.id,
        tipo_especial: data.categoria_especial || "Assinatura",
        ativo: true,
        valor_mensal: data.valor_total,
        created_at: new Date().toISOString()
      };
      mockState.costs.push(newCost);
    }
    
    return newTransaction;
  },

  async getTransactions() {
    await delay();
    return mockState.transactions;
  },

  async updateTransaction(id: string, data: Partial<Transaction>) {
    await delay();
    const index = mockState.transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      mockState.transactions[index] = { ...mockState.transactions[index], ...data };
      return mockState.transactions[index];
    }
    throw new Error("Transação não encontrada");
  },

  async deleteTransaction(id: string) {
    await delay();
    const index = mockState.transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      mockState.transactions.splice(index, 1);
      return true;
    }
    return false;
  },

  // === METAS ===
  async createGoal(data: Goal) {
    await delay();
    
    const newGoal = {
      id: Date.now().toString(),
      name: data.titulo,
      category: data.categoria_meta,
      createdAt: new Date(),
      targetAmount: data.valor_objetivo.toString(),
      currentAmount: (data.valor_inicial || 0).toString(),
      deadline: data.data_meta ? new Date(data.data_meta) : null,
      isActive: true,
      // Campos extras
      ...data
    };
    
    mockState.goals.push(newGoal);
    return newGoal;
  },

  async getGoals() {
    await delay();
    return mockState.goals;
  },

  async updateGoal(id: string, data: Partial<Goal>) {
    await delay();
    const index = mockState.goals.findIndex(g => g.id === id);
    if (index !== -1) {
      mockState.goals[index] = { ...mockState.goals[index], ...data };
      return mockState.goals[index];
    }
    throw new Error("Meta não encontrada");
  },

  // === CARTÕES ===
  async createCard(data: Card) {
    await delay();
    
    const newCard = {
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    
    mockState.cards.push(newCard);
    return newCard;
  },

  async getCards() {
    await delay();
    return mockState.cards;
  },

  async updateCard(id: string, data: Partial<Card>) {
    await delay();
    const index = mockState.cards.findIndex(c => c.id === id);
    if (index !== -1) {
      mockState.cards[index] = { ...mockState.cards[index], ...data };
      return mockState.cards[index];
    }
    throw new Error("Cartão não encontrado");
  },

  // === PARCELAS ===
  async createInstallments(installments: Installment[]) {
    await delay();
    
    const newInstallments = installments.map(installment => ({
      ...installment,
      id: Date.now().toString() + Math.random(),
      created_at: new Date().toISOString()
    }));
    
    mockState.installments.push(...newInstallments);
    return newInstallments;
  },

  async getInstallments() {
    await delay();
    return mockState.installments;
  },

  // === CONTAS A PAGAR ===
  async getBills() {
    await delay();
    return mockState.bills;
  },

  async updateBillStatus(id: string, status: string) {
    await delay();
    const index = mockState.bills.findIndex(b => b.id === id);
    if (index !== -1) {
      mockState.bills[index] = { 
        ...mockState.bills[index], 
        status
      };
      return mockState.bills[index];
    }
    throw new Error("Conta não encontrada");
  },

  // === ATUALIZAR STATUS DE TRANSAÇÃO ===
  async updateTransactionStatus(id: string, status: string) {
    await delay();
    const index = mockState.transactions.findIndex((t: any) => t.id === id);
    if (index !== -1) {
      const transaction = mockState.transactions[index] as any;
      mockState.transactions[index] = { 
        ...transaction, 
        status,
        isPaid: status === "pago",
        isScheduled: status === "agendado", 
        isPending: status === "a_pagar",
        paidAt: status === "pago" ? new Date() : null
      };
      return mockState.transactions[index];
    }
    throw new Error("Transação não encontrada");
  },

  // === PAGAR TRANSAÇÃO ===
  async payTransaction(id: string) {
    await delay();
    return this.updateTransactionStatus(id, "pago");
  },

  // === PAGAR PARCELA INDIVIDUAL ===
  async payInstallment(id: string) {
    await delay();
    
    // Importar dados das compras parceladas
    const { mockComprasParceladas } = await import("@/data/mock-data");
    
    // Buscar nas parcelas das compras mock
    for (const compra of mockComprasParceladas) {
      const parcela = compra.parcelas.find((p: any) => p.id === id);
      if (parcela) {
        parcela.status = "paga";
        parcela.paid_at = new Date().toISOString();
        return parcela;
      }
    }
    
    // Buscar também no estado interno se existir
    const index = mockState.installments.findIndex((i: any) => i.id === id);
    if (index !== -1) {
      const installment = mockState.installments[index] as any;
      mockState.installments[index] = { 
        ...installment, 
        status: "pago",
        paidAt: new Date().toISOString()
      };
      return mockState.installments[index];
    }
    
    throw new Error("Parcela não encontrada");
  },

  // === CUSTOS FIXOS ===
  async getCosts() {
    await delay();
    return mockState.costs;
  },

  // === ANALYTICS/DASHBOARD ===
  async getDashboardData() {
    await delay();
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Filtrar apenas transações PAGAS para cálculos de saldo
    const paidTransactions = mockState.transactions.filter((t: any) => 
      t.status === 'pago' || t.isPaid === true || (!t.status && !t.isPaid && !t.isPending && !t.isScheduled)
    );
    
    // Calcular dados do mês atual (apenas transações pagas)
    const currentMonthTransactions = paidTransactions.filter(t => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    const monthlyIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const monthlyExpenses = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    
    // Saldo total (apenas transações efetivamente pagas)
    const totalIncome = paidTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const totalExpenses = paidTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    
    // Separar transações pendentes e agendadas
    const pendingTransactions = mockState.transactions.filter((t: any) => 
      t.status === 'a_pagar' || t.isPending === true
    );
    
    const scheduledTransactions = mockState.transactions.filter((t: any) => 
      t.status === 'agendado' || t.isScheduled === true
    );
    
    // Calcular categorias de despesas (apenas pagas)
    const expenseCategories = currentMonthTransactions
      .filter((t: any) => t.type === 'expense')
      .reduce((acc: any[], t: any) => {
        const category = t.category || 'Outros';
        const existing = acc.find((c: any) => c.name === category);
        if (existing) {
          existing.value += Math.abs(parseFloat(t.amount));
        } else {
          acc.push({
            name: category,
            value: Math.abs(parseFloat(t.amount)),
            color: getCategoryColor(category)
          });
        }
        return acc;
      }, []);
    
    return {
      currentBalance: totalIncome - totalExpenses,
      monthlyIncome,
      monthlyExpenses,
      netResult: monthlyIncome - monthlyExpenses,
      transactions: mockState.transactions,
      bills: mockState.bills,
      goals: mockState.goals,
      cards: mockState.cards,
      // Separar transações por status
      pendingTransactions,
      scheduledTransactions,
      expenseCategories
    };
  },

  // === UTILS ===
  async resetMockData() {
    await delay();
    mockState = {
      transactions: [...mockTransactions],
      cards: [...mockCards],
      bills: [...mockBills],
      goals: [...mockFinancialGoals],
      installments: [],
      recurrences: [],
      costs: []
    };
    return true;
  },

  // === SIMULAÇÃO DE IA ===
  async analyzeTransaction(transactionData: any) {
    await delay(800); // Simular processamento de IA
    
    const suggestions = {
      category: transactionData.descricao.toLowerCase().includes('mercado') ? 'Alimentação' : 'Outros',
      isRecurring: ['spotify', 'netflix', 'internet', 'academia'].some(term => 
        transactionData.descricao.toLowerCase().includes(term)
      ),
      isSubscription: ['spotify', 'netflix', 'academia', 'plano'].some(term => 
        transactionData.descricao.toLowerCase().includes(term)
      )
    };
    
    return suggestions;
  }
};

// Função auxiliar para cores das categorias
function getCategoryColor(category: string): string {
  const colors = {
    'Alimentação': '#FF6B6B',
    'Transporte': '#4ECDC4', 
    'Moradia': '#45B7D1',
    'Saúde': '#96CEB4',
    'Entretenimento': '#FECA57',
    'Educação': '#6C5CE7',
    'Outros': '#A0A0A0'
  };
  return colors[category as keyof typeof colors] || '#A0A0A0';
}

// Log para debug (apenas em desenvolvimento)
if (import.meta.env.DEV) {
  console.log("🧪 Mock Adapter carregado - dados em memória ativa");
  console.log("📊 Estado inicial:", {
    transactions: mockState.transactions.length,
    cards: mockState.cards.length,
    bills: mockState.bills.length,
    goals: mockState.goals.length
  });
}