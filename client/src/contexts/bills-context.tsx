import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';

// Tipos para contas
export interface Bill {
  id: string;
  nome: string;
  valor: number;
  categoria: string;
  vencimento: Date;
  status: 'pago' | 'pendente' | 'vencido' | 'agendado';
  recorrente: boolean;
  frequencia?: 'mensal' | 'bimestral' | 'trimestral' | 'anual';
  proximoVencimento?: Date;
  historico: Array<{
    data: Date;
    valor: number;
    status: 'pago' | 'vencido';
    diasAtraso?: number;
    valorJuros?: number;
    valorMulta?: number;
  }>;
  fornecedor?: {
    nome: string;
    contato?: string;
    codigoBarras?: string;
    pixKey?: string;
  };
  lembretes: {
    antecedencia: number; // dias
    ativo: boolean;
    notificado?: boolean;
  };
  automacao?: {
    pagamentoAutomatico: boolean;
    contaOrigem?: string;
    condicoes?: string[];
  };
}

export interface BillsFilters {
  status: ('pago' | 'pendente' | 'vencido' | 'agendado')[];
  categoria: string[];
  periodo: {
    start: string;
    end: string;
  };
  valorMin: number;
  valorMax: number;
  recorrente?: boolean;
}

export interface BillsAnalytics {
  totalPendente: number;
  totalVencido: number;
  totalPago: number;
  proximosVencimentos: Array<{
    bill: Bill;
    diasRestantes: number;
    urgencia: 'critica' | 'alta' | 'media' | 'baixa';
  }>;
  estatisticasPagamento: {
    pontualidade: number; // % de contas pagas no prazo
    mediaAtraso: number; // dias de atraso médio
    totalJurosPagos: number;
  };
  padroesSazonais: {
    mesesMaisCars: Array<{ mes: string; total: number }>;
    categoriasMaisCars: Array<{ categoria: string; total: number }>;
  };
}

interface BillsContextType {
  // Estado principal
  bills: Bill[];
  filteredBills: Bill[];
  analytics: BillsAnalytics;
  filters: BillsFilters;
  isLoading: boolean;

  // Operações CRUD
  addBill: (bill: Omit<Bill, 'id'>) => Promise<void>;
  updateBill: (id: string, updates: Partial<Bill>) => Promise<void>;
  deleteBill: (id: string) => Promise<void>;
  duplicateBill: (id: string) => Promise<void>;

  // Operações de status
  markAsPaid: (id: string, dataPagamento?: Date, valorPago?: number) => Promise<void>;
  markAsPending: (id: string) => Promise<void>;
  schedulePayment: (id: string, dataAgendada: Date) => Promise<void>;

  // Filtros
  updateFilters: (newFilters: Partial<BillsFilters>) => void;
  clearFilters: () => void;

  // Automações
  processAutomaticPayments: () => Promise<void>;
  checkUpcomingBills: () => Array<{ bill: Bill; daysUntilDue: number }>;
  generateRecurringBills: () => Promise<void>;

  // Análises
  getBillInsights: () => BillsAnalytics;
  getCategorySpending: (categoria: string) => {
    total: number;
    average: number;
    trend: number;
  };
}

const BillsContext = createContext<BillsContextType | undefined>(undefined);

export const useBills = () => {
  const context = useContext(BillsContext);
  if (!context) {
    throw new Error('useBills deve ser usado dentro de BillsProvider');
  }
  return context;
};

// Dados mock de contas
const mockBills: Bill[] = [
  {
    id: '1',
    nome: 'Conta de Energia',
    valor: 189.50,
    categoria: 'Utilidades',
    vencimento: new Date('2024-12-15'),
    status: 'pendente',
    recorrente: true,
    frequencia: 'mensal',
    proximoVencimento: new Date('2025-01-15'),
    historico: [
      { data: new Date('2024-11-15'), valor: 175.30, status: 'pago' },
      { data: new Date('2024-10-15'), valor: 162.80, status: 'pago' }
    ],
    fornecedor: {
      nome: 'CPFL Energia',
      contato: '0800-010-0102',
      codigoBarras: '03399.73398 00000.001234 56789.012345 1 98760000018950'
    },
    lembretes: {
      antecedencia: 5,
      ativo: true
    },
    automacao: {
      pagamentoAutomatico: false
    }
  },
  {
    id: '2',
    nome: 'Internet Claro',
    valor: 89.90,
    categoria: 'Telecomunicações',
    vencimento: new Date('2024-12-10'),
    status: 'vencido',
    recorrente: true,
    frequencia: 'mensal',
    proximoVencimento: new Date('2025-01-10'),
    historico: [
      { data: new Date('2024-11-10'), valor: 89.90, status: 'vencido', diasAtraso: 3, valorJuros: 2.70 },
      { data: new Date('2024-10-10'), valor: 89.90, status: 'pago' }
    ],
    fornecedor: {
      nome: 'Claro Telecomunicações',
      contato: '1052',
      pixKey: 'claro@pix.com.br'
    },
    lembretes: {
      antecedencia: 3,
      ativo: true,
      notificado: true
    },
    automacao: {
      pagamentoAutomatico: true,
      contaOrigem: 'Nubank Conta'
    }
  },
  {
    id: '3',
    nome: 'Condomínio',
    valor: 650.00,
    categoria: 'Moradia',
    vencimento: new Date('2024-12-20'),
    status: 'agendado',
    recorrente: true,
    frequencia: 'mensal',
    proximoVencimento: new Date('2025-01-20'),
    historico: [
      { data: new Date('2024-11-20'), valor: 650.00, status: 'pago' },
      { data: new Date('2024-10-20'), valor: 630.00, status: 'pago' }
    ],
    fornecedor: {
      nome: 'Administradora Predial',
      contato: '(11) 3456-7890'
    },
    lembretes: {
      antecedencia: 7,
      ativo: true
    },
    automacao: {
      pagamentoAutomatico: true,
      contaOrigem: 'Itaú Conta Corrente'
    }
  }
];

// Funções utilitárias
const calculateBillsAnalytics = (bills: Bill[]): BillsAnalytics => {
  const hoje = new Date();
  
  const totalPendente = bills
    .filter(b => b.status === 'pendente')
    .reduce((sum, b) => sum + b.valor, 0);

  const totalVencido = bills
    .filter(b => b.status === 'vencido')
    .reduce((sum, b) => sum + b.valor, 0);

  const totalPago = bills
    .filter(b => b.status === 'pago')
    .reduce((sum, b) => sum + b.valor, 0);

  // Próximos vencimentos
  const proximosVencimentos = bills
    .filter(b => b.status === 'pendente' || b.status === 'agendado')
    .map(bill => {
      const diasRestantes = Math.ceil((bill.vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
      let urgencia: 'critica' | 'alta' | 'media' | 'baixa' = 'baixa';
      
      if (diasRestantes <= 0) urgencia = 'critica';
      else if (diasRestantes <= 3) urgencia = 'alta';
      else if (diasRestantes <= 7) urgencia = 'media';
      
      return { bill, diasRestantes, urgencia };
    })
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  // Estatísticas de pagamento
  const contasPagas = bills.flatMap(b => b.historico);
  const pontualidade = contasPagas.length > 0 
    ? (contasPagas.filter(h => !h.diasAtraso || h.diasAtraso === 0).length / contasPagas.length) * 100
    : 100;

  const mediaAtraso = contasPagas.length > 0
    ? contasPagas.reduce((sum, h) => sum + (h.diasAtraso || 0), 0) / contasPagas.length
    : 0;

  const totalJurosPagos = contasPagas.reduce((sum, h) => sum + (h.valorJuros || 0), 0);

  return {
    totalPendente,
    totalVencido,
    totalPago,
    proximosVencimentos,
    estatisticasPagamento: {
      pontualidade,
      mediaAtraso,
      totalJurosPagos
    },
    padroesSazonais: {
      mesesMaisCars: [
        { mes: 'Dezembro', total: 1240.50 },
        { mes: 'Janeiro', total: 1156.80 },
        { mes: 'Julho', total: 985.30 }
      ],
      categoriasMaisCars: [
        { categoria: 'Moradia', total: 7800.00 },
        { categoria: 'Utilidades', total: 2268.00 },
        { categoria: 'Telecomunicações', total: 1078.80 }
      ]
    }
  };
};

const applyBillsFilters = (bills: Bill[], filters: BillsFilters): Bill[] => {
  return bills.filter(bill => {
    // Filtro por status
    if (filters.status.length > 0 && !filters.status.includes(bill.status)) {
      return false;
    }

    // Filtro por categoria
    if (filters.categoria.length > 0 && !filters.categoria.includes(bill.categoria)) {
      return false;
    }

    // Filtro por período
    const billDate = bill.vencimento;
    const startDate = new Date(filters.periodo.start);
    const endDate = new Date(filters.periodo.end);
    
    if (billDate < startDate || billDate > endDate) {
      return false;
    }

    // Filtro por valor
    if (bill.valor < filters.valorMin || bill.valor > filters.valorMax) {
      return false;
    }

    // Filtro por recorrência
    if (filters.recorrente !== undefined && bill.recorrente !== filters.recorrente) {
      return false;
    }

    return true;
  });
};

// Provider do Context
export const BillsProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [bills, setBills] = useState<Bill[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<BillsFilters>({
    status: [],
    categoria: [],
    periodo: {
      start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
      end: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0).toISOString().split('T')[0]
    },
    valorMin: 0,
    valorMax: Infinity
  });

  // Carregar dados iniciais
  useEffect(() => {
    const loadBills = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        
        const savedBills = localStorage.getItem('finai_bills');
        if (savedBills) {
          const parsedBills = JSON.parse(savedBills);
          // Converter dates back from strings
          const billsWithDates = parsedBills.map((bill: any) => ({
            ...bill,
            vencimento: new Date(bill.vencimento),
            proximoVencimento: bill.proximoVencimento ? new Date(bill.proximoVencimento) : undefined,
            historico: bill.historico.map((h: any) => ({
              ...h,
              data: new Date(h.data)
            }))
          }));
          setBills(billsWithDates);
        } else {
          setBills(mockBills);
          localStorage.setItem('finai_bills', JSON.stringify(mockBills));
        }
      } catch (error) {
        toast({
          title: "Erro ao carregar contas",
          description: "Usando dados padrão",
          variant: "destructive"
        });
        setBills(mockBills);
      } finally {
        setIsLoading(false);
      }
    };

    loadBills();
  }, [toast]);

  // Persistir mudanças
  useEffect(() => {
    if (bills.length > 0) {
      localStorage.setItem('finai_bills', JSON.stringify(bills));
    }
  }, [bills]);

  // Jobs automáticos para verificar vencimentos
  useEffect(() => {
    const checkBills = () => {
      const hoje = new Date();
      bills.forEach(bill => {
        if (bill.lembretes.ativo && !bill.lembretes.notificado) {
          const diasRestantes = Math.ceil((bill.vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diasRestantes <= bill.lembretes.antecedencia && diasRestantes >= 0) {
            toast({
              title: "Lembrete de Vencimento",
              description: `${bill.nome} vence em ${diasRestantes} dias - R$ ${bill.valor.toFixed(2)}`
            });
            
            // Marcar como notificado
            setBills(prev => prev.map(b => 
              b.id === bill.id 
                ? { ...b, lembretes: { ...b.lembretes, notificado: true } }
                : b
            ));
          }
        }
      });
    };

    // Verificar a cada minuto (em produção seria menos frequente)
    const interval = setInterval(checkBills, 60000);
    return () => clearInterval(interval);
  }, [bills, toast]);

  // Filtros aplicados
  const filteredBills = applyBillsFilters(bills, filters);
  
  // Analytics calculadas
  const analytics = calculateBillsAnalytics(filteredBills);

  // Operações CRUD
  const addBill = useCallback(async (newBill: Omit<Bill, 'id'>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const bill: Bill = {
        ...newBill,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        historico: []
      };

      setBills(prev => [...prev, bill]);
      
      toast({
        title: "Conta adicionada",
        description: `${bill.nome} - R$ ${bill.valor.toFixed(2)}`
      });
    } catch (error) {
      toast({
        title: "Erro ao adicionar conta",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateBill = useCallback(async (id: string, updates: Partial<Bill>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setBills(prev =>
        prev.map(bill =>
          bill.id === id ? { ...bill, ...updates } : bill
        )
      );
      
      toast({
        title: "Conta atualizada",
        description: "Alterações salvas com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao atualizar conta",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteBill = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setBills(prev => prev.filter(bill => bill.id !== id));
      
      toast({
        title: "Conta removida",
        description: "Conta excluída com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao remover conta",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const duplicateBill = useCallback(async (id: string) => {
    const original = bills.find(b => b.id === id);
    if (!original) return;

    const duplicate = {
      ...original,
      nome: `${original.nome} (Cópia)`,
      vencimento: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000) // +30 dias
    };

    delete (duplicate as any).id;
    await addBill(duplicate);
  }, [bills, addBill]);

  // Operações de status
  const markAsPaid = useCallback(async (id: string, dataPagamento?: Date, valorPago?: number) => {
    const bill = bills.find(b => b.id === id);
    if (!bill) return;

    const pagamento = {
      data: dataPagamento || new Date(),
      valor: valorPago || bill.valor,
      status: 'pago' as const
    };

    await updateBill(id, {
      status: 'pago',
      historico: [...bill.historico, pagamento]
    });
  }, [bills, updateBill]);

  const markAsPending = useCallback(async (id: string) => {
    await updateBill(id, { status: 'pendente' });
  }, [updateBill]);

  const schedulePayment = useCallback(async (id: string, dataAgendada: Date) => {
    await updateBill(id, {
      status: 'agendado',
      automacao: {
        pagamentoAutomatico: true,
        contaOrigem: 'Conta Principal'
      }
    });
    
    toast({
      title: "Pagamento agendado",
      description: `Agendado para ${dataAgendada.toLocaleDateString('pt-BR')}`
    });
  }, [updateBill, toast]);

  // Filtros
  const updateFilters = useCallback((newFilters: Partial<BillsFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      status: [],
      categoria: [],
      periodo: {
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        end: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 0).toISOString().split('T')[0]
      },
      valorMin: 0,
      valorMax: Infinity
    });
  }, []);

  // Automações
  const processAutomaticPayments = useCallback(async () => {
    const billsForAutoPayment = bills.filter(b => 
      b.automacao?.pagamentoAutomatico && 
      b.status === 'agendado' &&
      b.vencimento <= new Date()
    );

    for (const bill of billsForAutoPayment) {
      await markAsPaid(bill.id);
      toast({
        title: "Pagamento Automático",
        description: `${bill.nome} pago automaticamente - R$ ${bill.valor.toFixed(2)}`
      });
    }
  }, [bills, markAsPaid, toast]);

  const checkUpcomingBills = useCallback(() => {
    const hoje = new Date();
    return bills
      .filter(b => b.status === 'pendente')
      .map(bill => ({
        bill,
        daysUntilDue: Math.ceil((bill.vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
      }))
      .filter(item => item.daysUntilDue <= 30) // Próximos 30 dias
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [bills]);

  const generateRecurringBills = useCallback(async () => {
    const billsToRenew = bills.filter(b => 
      b.recorrente && 
      b.proximoVencimento && 
      b.proximoVencimento <= new Date()
    );

    for (const originalBill of billsToRenew) {
      if (!originalBill.proximoVencimento || !originalBill.frequencia) continue;

      const newVencimento = new Date(originalBill.proximoVencimento);
      
      // Calcular próximo vencimento baseado na frequência
      switch (originalBill.frequencia) {
        case 'mensal':
          newVencimento.setMonth(newVencimento.getMonth() + 1);
          break;
        case 'bimestral':
          newVencimento.setMonth(newVencimento.getMonth() + 2);
          break;
        case 'trimestral':
          newVencimento.setMonth(newVencimento.getMonth() + 3);
          break;
        case 'anual':
          newVencimento.setFullYear(newVencimento.getFullYear() + 1);
          break;
      }

      const newBill = {
        ...originalBill,
        vencimento: new Date(originalBill.proximoVencimento),
        proximoVencimento: newVencimento,
        status: 'pendente' as const,
        lembretes: {
          ...originalBill.lembretes,
          notificado: false
        }
      };

      delete (newBill as any).id;
      await addBill(newBill);
    }
  }, [bills, addBill]);

  // Análises
  const getBillInsights = useCallback(() => {
    return calculateBillsAnalytics(bills);
  }, [bills]);

  const getCategorySpending = useCallback((categoria: string) => {
    const categoryBills = bills.filter(b => b.categoria === categoria);
    const total = categoryBills.reduce((sum, b) => sum + b.valor, 0);
    const average = categoryBills.length > 0 ? total / categoryBills.length : 0;
    
    return {
      total,
      average,
      trend: Math.random() * 20 - 10 // Simulado
    };
  }, [bills]);

  const contextValue: BillsContextType = {
    bills,
    filteredBills,
    analytics,
    filters,
    isLoading,
    addBill,
    updateBill,
    deleteBill,
    duplicateBill,
    markAsPaid,
    markAsPending,
    schedulePayment,
    updateFilters,
    clearFilters,
    processAutomaticPayments,
    checkUpcomingBills,
    generateRecurringBills,
    getBillInsights,
    getCategorySpending
  };

  return (
    <BillsContext.Provider value={contextValue}>
      {children}
    </BillsContext.Provider>
  );
};