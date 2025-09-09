/**
 * Supabase Adapter - Futuro gerenciamento de dados com PostgreSQL
 * 🚧 Implementação básica - será expandida na fase final
 */

// Importações futuras do Supabase
// import { createClient } from '@supabase/supabase-js';

// Cliente Supabase (será configurado futuramente)
// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

export const supabaseAdapter = {
  // === TRANSAÇÕES ===
  async createTransaction(data: any) {
    // TODO: Implementar inserção no Supabase
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async getTransactions() {
    // TODO: Implementar busca no Supabase
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async updateTransaction(id: string, data: any) {
    // TODO: Implementar atualização no Supabase
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async deleteTransaction(id: string) {
    // TODO: Implementar exclusão no Supabase
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === METAS ===
  async createGoal(data: any) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async getGoals() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async updateGoal(id: string, data: any) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === CARTÕES ===
  async createCard(data: any) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async getCards() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async updateCard(id: string, data: any) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === PARCELAS ===
  async createInstallments(installments: any[]) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async getInstallments() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === CONTAS A PAGAR ===
  async getBills() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async updateBillStatus(id: string, status: string) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === CUSTOS FIXOS ===
  async getCosts() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === ATUALIZAR STATUS DE TRANSAÇÕES ===
  async updateTransactionStatus(id: string, status: string) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  async payTransaction(id: string) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === PARCELAS INDIVIDUAIS ===
  async payInstallment(id: string) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === ANALYTICS/DASHBOARD ===
  async getDashboardData() {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  },

  // === SIMULAÇÃO DE IA ===
  async analyzeTransaction(transactionData: any) {
    console.warn("Supabase não implementado ainda - use MOCK_MODE=true");
    throw new Error("Supabase adapter não está pronto. Use MOCK_MODE=true");
  }
};

// Implementação futura com Supabase:
/*
export const supabaseAdapter = {
  async createTransaction(data: any) {
    const { data: result, error } = await supabase
      .from('transactions')
      .insert(data)
      .select()
      .single();
    
    if (error) throw error;
    return result;
  },

  async getTransactions() {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // ... outras implementações
};
*/

console.log("🏗️ Supabase Adapter carregado - aguardando implementação final");