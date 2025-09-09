/**
 * API Unificada - Sistema que alterna entre Mock e Supabase
 * Usa MOCK_MODE para determinar qual adapter utilizar
 */

import { mockAPI } from "./mock-adapter";
import { supabaseAdapter } from "./supabase-adapter";

// Verificar modo atual
const isMockMode = import.meta.env.VITE_MOCK_MODE === "true" || 
                   import.meta.env.MODE === "development";

// Selecionar adapter baseado no modo
export const api = isMockMode ? mockAPI : supabaseAdapter;

// Log do modo atual
if (import.meta.env.DEV) {
  console.log(`🔄 API Mode: ${isMockMode ? "MOCK (desenvolvimento)" : "SUPABASE (produção)"}`);
  console.log("💡 Para alternar: defina VITE_MOCK_MODE=true/.env");
}

// Interface unificada para TypeScript
export interface APIInterface {
  // Transações
  createTransaction(data: any): Promise<any>;
  getTransactions(): Promise<any[]>;
  updateTransaction(id: string, data: any): Promise<any>;
  deleteTransaction(id: string): Promise<boolean>;

  // Metas
  createGoal(data: any): Promise<any>;
  getGoals(): Promise<any[]>;
  updateGoal(id: string, data: any): Promise<any>;

  // Cartões
  createCard(data: any): Promise<any>;
  getCards(): Promise<any[]>;
  updateCard(id: string, data: any): Promise<any>;

  // Parcelas
  createInstallments(installments: any[]): Promise<any[]>;
  getInstallments(): Promise<any[]>;

  // Contas
  getBills(): Promise<any[]>;
  updateBillStatus(id: string, status: string): Promise<any>;

  // Atualizar Status de Transações
  updateTransactionStatus(id: string, status: string): Promise<any>;
  payTransaction(id: string): Promise<any>;

  // Parcelas individuais
  payInstallment(id: string): Promise<any>;

  // Custos Fixos
  getCosts(): Promise<any[]>;

  // Dashboard
  getDashboardData(): Promise<any>;

  // IA
  analyzeTransaction(data: any): Promise<any>;
}

// Funções de conveniência para o formulário
export const formAPI = {
  /**
   * Salvar transação com lógica completa (parcelas, recorrência, etc.)
   */
  async saveTransaction(formData: any) {
    try {
      // 1. Criar transação principal
      const transaction = await api.createTransaction(formData);

      // 2. Se for parcelado, criar parcelas
      if (formData.forma_pagamento === "cartao_credito" && 
          formData.parcelas_qtd > 1) {
        
        const installments = generateInstallments(
          transaction.id,
          formData.parcelas_qtd,
          formData.valor_parcela || formData.valor_total,
          formData.caixa_data
        );
        
        await api.createInstallments(installments);
      }

      // 3. Analisar com IA (se disponível)
      try {
        const aiSuggestions = await api.analyzeTransaction(formData);
        return { transaction, aiSuggestions };
      } catch (aiError) {
        console.warn("IA não disponível:", aiError);
        return { transaction, aiSuggestions: null };
      }

    } catch (error) {
      console.error("Erro ao salvar transação:", error);
      throw error;
    }
  },

  /**
   * Salvar meta
   */
  async saveGoal(formData: any) {
    return await api.createGoal(formData);
  },

  /**
   * Salvar cartão
   */
  async saveCard(formData: any) {
    return await api.createCard(formData);
  }
};

// Utilitário para gerar parcelas
function generateInstallments(
  transactionId: string, 
  qtdParcelas: number, 
  valorParcela: number, 
  dataInicio: string
) {
  const installments = [];
  const startDate = new Date(dataInicio);

  for (let i = 1; i <= qtdParcelas; i++) {
    const vencimento = new Date(startDate);
    vencimento.setMonth(vencimento.getMonth() + i - 1);

    installments.push({
      transaction_master_id: transactionId,
      parcela_num: i,
      parcelas_qtd: qtdParcelas,
      valor_parcela: valorParcela,
      vencimento: vencimento.toISOString().split('T')[0],
      status: "a_pagar"
    });
  }

  return installments;
}

// Hooks personalizados para React Query (opcional)
export const useAPI = () => {
  return {
    // Queries
    useTransactions: () => ({ queryKey: ["transactions"], queryFn: api.getTransactions }),
    useGoals: () => ({ queryKey: ["goals"], queryFn: api.getGoals }),
    useCards: () => ({ queryKey: ["cards"], queryFn: api.getCards }),
    useBills: () => ({ queryKey: ["bills"], queryFn: api.getBills }),
    useDashboard: () => ({ queryKey: ["dashboard"], queryFn: api.getDashboardData }),

    // Mutations
    createTransaction: api.createTransaction,
    createGoal: api.createGoal,
    createCard: api.createCard
  };
};

export default api;