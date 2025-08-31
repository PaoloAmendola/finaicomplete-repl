import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { mockTransactions } from '@/data/mock-data';
import { useToast } from '@/hooks/use-toast';

// Tipos para transações
export interface Transaction {
  id: string;
  description: string;
  amount: string;
  category: string;
  type: 'income' | 'expense';
  date: string;
  account?: string;
  tags?: string[];
  recurring?: boolean;
  installment?: {
    current: number;
    total: number;
    groupId: string;
  };
  metadata?: {
    location?: string;
    paymentMethod?: string;
    reference?: string;
  };
}

export interface TransactionFilters {
  dateRange: {
    start: string;
    end: string;
  };
  categories: string[];
  types: ('income' | 'expense')[];
  accounts: string[];
  amountRange: {
    min: number;
    max: number;
  };
  searchQuery: string;
}

export interface TransactionAggregations {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  byCategory: Record<string, { amount: number; count: number; percentage: number }>;
  byMonth: Record<string, { income: number; expense: number; net: number }>;
  trends: {
    weeklyAverage: number;
    monthlyGrowth: number;
    topCategories: Array<{ category: string; amount: number; trend: number }>;
  };
}

interface TransactionsContextType {
  // Estado principal
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  aggregations: TransactionAggregations;
  filters: TransactionFilters;
  isLoading: boolean;

  // Operações CRUD
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  duplicateTransaction: (id: string) => Promise<void>;

  // Filtros e busca
  updateFilters: (newFilters: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
  searchTransactions: (query: string) => void;

  // Operações em lote
  bulkDeleteTransactions: (ids: string[]) => Promise<void>;
  bulkUpdateCategory: (ids: string[], category: string) => Promise<void>;
  importTransactions: (transactions: Omit<Transaction, 'id'>[]) => Promise<void>;

  // Análises avançadas
  getTransactionsByPeriod: (startDate: string, endDate: string) => Transaction[];
  getCategoryInsights: (category: string) => {
    total: number;
    average: number;
    trend: number;
    topMerchants: Array<{ description: string; total: number }>;
  };
  getSpendingPatterns: () => {
    dailyPatterns: Record<string, number>;
    weeklyPatterns: Record<string, number>;
    monthlyPatterns: Record<string, number>;
  };
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions deve ser usado dentro de TransactionsProvider');
  }
  return context;
};

// Funções utilitárias para cálculos
const calculateAggregations = (transactions: Transaction[]): TransactionAggregations => {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  const netBalance = totalIncome - totalExpenses;

  // Agregação por categoria
  const byCategory: Record<string, { amount: number; count: number; percentage: number }> = {};
  
  transactions.forEach(transaction => {
    const category = transaction.category;
    const amount = transaction.type === 'expense' 
      ? Math.abs(parseFloat(transaction.amount))
      : parseFloat(transaction.amount);

    if (!byCategory[category]) {
      byCategory[category] = { amount: 0, count: 0, percentage: 0 };
    }
    
    byCategory[category].amount += amount;
    byCategory[category].count += 1;
  });

  // Calcular percentuais
  Object.keys(byCategory).forEach(category => {
    byCategory[category].percentage = totalExpenses > 0 
      ? (byCategory[category].amount / totalExpenses) * 100 
      : 0;
  });

  // Agregação por mês
  const byMonth: Record<string, { income: number; expense: number; net: number }> = {};
  
  transactions.forEach(transaction => {
    const monthKey = new Date(transaction.date).toISOString().slice(0, 7); // YYYY-MM
    const amount = parseFloat(transaction.amount);

    if (!byMonth[monthKey]) {
      byMonth[monthKey] = { income: 0, expense: 0, net: 0 };
    }

    if (transaction.type === 'income') {
      byMonth[monthKey].income += amount;
    } else {
      byMonth[monthKey].expense += Math.abs(amount);
    }
    
    byMonth[monthKey].net = byMonth[monthKey].income - byMonth[monthKey].expense;
  });

  // Tendências e insights
  const categories = Object.entries(byCategory)
    .sort(([,a], [,b]) => b.amount - a.amount)
    .slice(0, 5);

  const trends = {
    weeklyAverage: totalExpenses / 4, // Simulado
    monthlyGrowth: 12.5, // Simulado
    topCategories: categories.map(([category, data]) => ({
      category,
      amount: data.amount,
      trend: Math.random() * 20 - 10 // Trend simulado entre -10% e +10%
    }))
  };

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    byCategory,
    byMonth,
    trends
  };
};

const applyFilters = (transactions: Transaction[], filters: TransactionFilters): Transaction[] => {
  return transactions.filter(transaction => {
    // Filtro por data
    const transactionDate = new Date(transaction.date);
    const startDate = new Date(filters.dateRange.start);
    const endDate = new Date(filters.dateRange.end);
    
    if (transactionDate < startDate || transactionDate > endDate) {
      return false;
    }

    // Filtro por categoria
    if (filters.categories.length > 0 && !filters.categories.includes(transaction.category)) {
      return false;
    }

    // Filtro por tipo
    if (filters.types.length > 0 && !filters.types.includes(transaction.type)) {
      return false;
    }

    // Filtro por conta
    if (filters.accounts.length > 0 && transaction.account && !filters.accounts.includes(transaction.account)) {
      return false;
    }

    // Filtro por valor
    const amount = Math.abs(parseFloat(transaction.amount));
    if (amount < filters.amountRange.min || amount > filters.amountRange.max) {
      return false;
    }

    // Filtro por busca
    if (filters.searchQuery && !transaction.description.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });
};

// Provider do Context
export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<TransactionFilters>({
    dateRange: {
      start: new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1).toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    categories: [],
    types: [],
    accounts: [],
    amountRange: { min: 0, max: Infinity },
    searchQuery: ''
  });

  // Cargar dados iniciais
  useEffect(() => {
    const loadTransactions = async () => {
      setIsLoading(true);
      try {
        // Simular carregamento
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Carregar do localStorage primeiro, depois mock
        const savedTransactions = localStorage.getItem('finai_transactions');
        if (savedTransactions) {
          setTransactions(JSON.parse(savedTransactions));
        } else {
          setTransactions(mockTransactions);
          localStorage.setItem('finai_transactions', JSON.stringify(mockTransactions));
        }
      } catch (error) {
        toast({
          title: "Erro ao carregar transações",
          description: "Usando dados padrão",
          variant: "destructive"
        });
        setTransactions(mockTransactions);
      } finally {
        setIsLoading(false);
      }
    };

    loadTransactions();
  }, [toast]);

  // Persistir mudanças no localStorage
  useEffect(() => {
    if (transactions.length > 0) {
      localStorage.setItem('finai_transactions', JSON.stringify(transactions));
    }
  }, [transactions]);

  // Aplicar filtros
  const filteredTransactions = applyFilters(transactions, filters);
  
  // Calcular agregações
  const aggregations = calculateAggregations(filteredTransactions);

  // Operações CRUD
  const addTransaction = useCallback(async (newTransaction: Omit<Transaction, 'id'>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300)); // Simular API
      
      const transaction: Transaction = {
        ...newTransaction,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
      };

      setTransactions(prev => [transaction, ...prev]);
      
      toast({
        title: "Transação adicionada",
        description: `${transaction.description} - R$ ${Math.abs(parseFloat(transaction.amount)).toFixed(2)}`
      });
    } catch (error) {
      toast({
        title: "Erro ao adicionar transação",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setTransactions(prev =>
        prev.map(transaction =>
          transaction.id === id ? { ...transaction, ...updates } : transaction
        )
      );
      
      toast({
        title: "Transação atualizada",
        description: "Alterações salvas com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao atualizar transação",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteTransaction = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setTransactions(prev => prev.filter(transaction => transaction.id !== id));
      
      toast({
        title: "Transação removida",
        description: "Transação excluída com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao remover transação",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const duplicateTransaction = useCallback(async (id: string) => {
    const original = transactions.find(t => t.id === id);
    if (!original) return;

    const duplicate = {
      ...original,
      description: `${original.description} (Cópia)`,
      date: new Date().toISOString().split('T')[0]
    };

    delete (duplicate as any).id;
    await addTransaction(duplicate);
  }, [transactions, addTransaction]);

  // Filtros e busca
  const updateFilters = useCallback((newFilters: Partial<TransactionFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      dateRange: {
        start: new Date(new Date().getFullYear(), new Date().getMonth() - 2, 1).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
      },
      categories: [],
      types: [],
      accounts: [],
      amountRange: { min: 0, max: Infinity },
      searchQuery: ''
    });
  }, []);

  const searchTransactions = useCallback((query: string) => {
    updateFilters({ searchQuery: query });
  }, [updateFilters]);

  // Operações em lote
  const bulkDeleteTransactions = useCallback(async (ids: string[]) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setTransactions(prev => prev.filter(transaction => !ids.includes(transaction.id)));
      
      toast({
        title: "Transações removidas",
        description: `${ids.length} transações excluídas`
      });
    } catch (error) {
      toast({
        title: "Erro na operação em lote",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const bulkUpdateCategory = useCallback(async (ids: string[], category: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setTransactions(prev =>
        prev.map(transaction =>
          ids.includes(transaction.id) ? { ...transaction, category } : transaction
        )
      );
      
      toast({
        title: "Categoria atualizada",
        description: `${ids.length} transações atualizadas para "${category}"`
      });
    } catch (error) {
      toast({
        title: "Erro na atualização em lote",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const importTransactions = useCallback(async (newTransactions: Omit<Transaction, 'id'>[]) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const transactionsWithIds = newTransactions.map(t => ({
        ...t,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
      }));

      setTransactions(prev => [...transactionsWithIds, ...prev]);
      
      toast({
        title: "Importação concluída",
        description: `${newTransactions.length} transações importadas`
      });
    } catch (error) {
      toast({
        title: "Erro na importação",
        description: "Verifique o formato dos dados",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Análises avançadas
  const getTransactionsByPeriod = useCallback((startDate: string, endDate: string) => {
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate);
    });
  }, [transactions]);

  const getCategoryInsights = useCallback((category: string) => {
    const categoryTransactions = transactions.filter(t => t.category === category);
    const total = categoryTransactions.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
    const average = categoryTransactions.length > 0 ? total / categoryTransactions.length : 0;

    // Top merchants/descrições para a categoria
    const merchantTotals: Record<string, number> = {};
    categoryTransactions.forEach(t => {
      const merchant = t.description.split(' ')[0]; // Primeira palavra como "merchant"
      merchantTotals[merchant] = (merchantTotals[merchant] || 0) + Math.abs(parseFloat(t.amount));
    });

    const topMerchants = Object.entries(merchantTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([description, total]) => ({ description, total }));

    return {
      total,
      average,
      trend: Math.random() * 30 - 15, // Simulado: trend entre -15% e +15%
      topMerchants
    };
  }, [transactions]);

  const getSpendingPatterns = useCallback(() => {
    const patterns = {
      dailyPatterns: {} as Record<string, number>,
      weeklyPatterns: {} as Record<string, number>,
      monthlyPatterns: {} as Record<string, number>
    };

    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        const date = new Date(transaction.date);
        const amount = Math.abs(parseFloat(transaction.amount));

        // Padrões diários (dia da semana)
        const dayName = date.toLocaleDateString('pt-BR', { weekday: 'long' });
        patterns.dailyPatterns[dayName] = (patterns.dailyPatterns[dayName] || 0) + amount;

        // Padrões semanais (semana do mês)
        const weekOfMonth = Math.ceil(date.getDate() / 7);
        const weekKey = `Semana ${weekOfMonth}`;
        patterns.weeklyPatterns[weekKey] = (patterns.weeklyPatterns[weekKey] || 0) + amount;

        // Padrões mensais
        const monthKey = date.toLocaleDateString('pt-BR', { month: 'long' });
        patterns.monthlyPatterns[monthKey] = (patterns.monthlyPatterns[monthKey] || 0) + amount;
      }
    });

    return patterns;
  }, [transactions]);

  const contextValue: TransactionsContextType = {
    transactions,
    filteredTransactions,
    aggregations,
    filters,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    duplicateTransaction,
    updateFilters,
    clearFilters,
    searchTransactions,
    bulkDeleteTransactions,
    bulkUpdateCategory,
    importTransactions,
    getTransactionsByPeriod,
    getCategoryInsights,
    getSpendingPatterns
  };

  return (
    <TransactionsContext.Provider value={contextValue}>
      {children}
    </TransactionsContext.Provider>
  );
};