import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { mockCartoes } from '@/data/mock-data';
import type { Cartao } from '@/utils/installment-calculations';

// Tipos estendidos para cartões
export interface CreditCard extends Cartao {
  configuracoes: {
    limiteBloqueio: number; // % do limite para bloquear
    alertaLimite: number; // % do limite para alertar
    fechamentoFatura: number; // dia do mês
    vencimentoFatura: number; // dia do mês
  };
  historico: Array<{
    data: Date;
    valor: number;
    tipo: 'compra' | 'pagamento' | 'estorno' | 'juros' | 'anuidade';
    descricao: string;
    parcela?: { atual: number; total: number };
    aprovado: boolean;
  }>;
  insights: {
    categoriaPreferida: string;
    gastoMedioMensal: number;
    tendencia: 'crescente' | 'estavel' | 'decrescente';
    pontuacao: number; // Score de uso responsável
  };
}

export interface FaturaDetalhada {
  id: string;
  cartao_id: string;
  periodo: { inicio: Date; fim: Date };
  valor_total: number;
  valor_minimo: number;
  vencimento: Date;
  status: 'aberta' | 'fechada' | 'paga' | 'vencida';
  transacoes: Array<{
    id: string;
    data: Date;
    descricao: string;
    valor: number;
    categoria: string;
    parcela?: { atual: number; total: number };
  }>;
  parcelamentos: Array<{
    id: string;
    descricao: string;
    valor_total: number;
    parcelas_restantes: number;
    valor_parcela: number;
  }>;
  taxas: {
    juros?: number;
    multa?: number;
    anuidade?: number;
    outros?: Array<{ nome: string; valor: number }>;
  };
}

export interface CardFilters {
  status: ('ativo' | 'inativo' | 'bloqueado')[];
  utilizacao: { min: number; max: number }; // % de utilização
  valorMin: number;
  valorMax: number;
  bancos: string[];
}

export interface CardAnalytics {
  utilizacaoMedia: number;
  limiteTotalDisponivel: number;
  gastoMensal: number;
  economiaJuros: number; // Economia por não usar rotativo
  scoreMedio: number;
  alertasAtivos: number;
  cartoesRisco: CreditCard[]; // Cartões com alta utilização
  oportunidades: Array<{
    tipo: 'aumento_limite' | 'cashback' | 'reducao_anuidade';
    cartao: string;
    beneficio: string;
    economiaEstimada: number;
  }>;
}

interface CreditCardsContextType {
  // Estado principal
  cards: CreditCard[];
  filteredCards: CreditCard[];
  analytics: CardAnalytics;
  filters: CardFilters;
  isLoading: boolean;

  // Operações CRUD
  addCard: (card: Omit<CreditCard, 'id'>) => Promise<void>;
  updateCard: (id: string, updates: Partial<CreditCard>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  toggleCardStatus: (id: string) => Promise<void>;

  // Operações de limite
  requestLimitIncrease: (id: string, novoLimite: number, justificativa: string) => Promise<void>;
  updateLimitSettings: (id: string, configuracoes: Partial<CreditCard['configuracoes']>) => Promise<void>;

  // Gestão de faturas
  getCurrentStatement: (cardId: string) => FaturaDetalhada | null;
  payStatement: (cardId: string, valor: number, tipo: 'total' | 'minimo' | 'personalizado') => Promise<void>;
  getStatementHistory: (cardId: string) => FaturaDetalhada[];

  // Análises de parcelamento
  consolidateInstallments: () => Array<{
    descricao: string;
    cartoes: string[];
    parcelas_total: number;
    valor_mensal: number;
    valor_restante: number;
  }>;
  calculateBestPaymentStrategy: (valor: number) => Array<{
    cartao: string;
    parcelas: number;
    valor_parcela: number;
    custo_total: number;
    economia: number;
  }>;

  // Filtros
  updateFilters: (newFilters: Partial<CardFilters>) => void;
  clearFilters: () => void;
}

const CreditCardsContext = createContext<CreditCardsContextType | undefined>(undefined);

export const useCreditCards = () => {
  const context = useContext(CreditCardsContext);
  if (!context) {
    throw new Error('useCreditCards deve ser usado dentro de CreditCardsProvider');
  }
  return context;
};

// Dados mock estendidos
const mockCreditCards: CreditCard[] = mockCartoes.map(cartao => ({
  ...cartao,
  configuracoes: {
    limiteBloqueio: 95,
    alertaLimite: 80,
    fechamentoFatura: 5,
    vencimentoFatura: 15
  },
  historico: [
    {
      data: new Date('2024-12-01'),
      valor: 156.80,
      tipo: 'compra',
      descricao: 'Uber Eats - Almoço',
      aprovado: true
    },
    {
      data: new Date('2024-11-28'),
      valor: 1200.00,
      tipo: 'compra',
      descricao: 'Magazine Luiza - Smart TV',
      parcela: { atual: 1, total: 12 },
      aprovado: true
    },
    {
      data: new Date('2024-11-15'),
      valor: 2500.00,
      tipo: 'pagamento',
      descricao: 'Pagamento Fatura',
      aprovado: true
    }
  ],
  insights: {
    categoriaPreferida: 'Alimentação',
    gastoMedioMensal: 1850.00,
    tendencia: 'crescente',
    pontuacao: 85
  }
}));

// Funções utilitárias
const calculateCardAnalytics = (cards: CreditCard[]): CardAnalytics => {
  const utilizacaoMedia = cards.length > 0 
    ? cards.reduce((sum, card) => {
        const usado = card.limite_total - card.limite_disponivel;
        return sum + (usado / card.limite_total) * 100;
      }, 0) / cards.length
    : 0;

  const limiteTotalDisponivel = cards.reduce((sum, card) => sum + card.limite_disponivel, 0);
  
  const gastoMensal = cards.reduce((sum, card) => {
    const usado = card.limite_total - card.limite_disponivel;
    return sum + usado;
  }, 0);

  const cartoesRisco = cards.filter(card => {
    const utilizacao = ((card.limite_total - card.limite_disponivel) / card.limite_total) * 100;
    return utilizacao >= 85;
  });

  const oportunidades = cards.map(card => {
    const insights = [];
    const utilizacao = ((card.limite_total - card.limite_disponivel) / card.limite_total) * 100;
    
    if (utilizacao < 30 && card.insights.pontuacao > 80) {
      insights.push({
        tipo: 'aumento_limite' as const,
        cartao: card.nome,
        beneficio: 'Solicitar aumento de limite',
        economiaEstimada: 0
      });
    }
    
    if (card.insights.gastoMedioMensal > 1000) {
      insights.push({
        tipo: 'cashback' as const,
        cartao: card.nome,
        beneficio: 'Cartão com cashback',
        economiaEstimada: card.insights.gastoMedioMensal * 0.01 // 1% de volta
      });
    }

    return insights;
  }).flat();

  return {
    utilizacaoMedia,
    limiteTotalDisponivel,
    gastoMensal,
    economiaJuros: 0, // Calculado baseado em não usar rotativo
    scoreMedio: cards.reduce((sum, card) => sum + card.insights.pontuacao, 0) / cards.length,
    alertasAtivos: cartoesRisco.length,
    cartoesRisco,
    oportunidades
  };
};

const applyCardFilters = (cards: CreditCard[], filters: CardFilters): CreditCard[] => {
  return cards.filter(card => {
    // Status (mapeando ativo para o filtro)
    const status = card.ativo ? 'ativo' : 'inativo';
    if (filters.status.length > 0 && !filters.status.includes(status)) {
      return false;
    }

    // Utilização
    const utilizacao = ((card.limite_total - card.limite_disponivel) / card.limite_total) * 100;
    if (utilizacao < filters.utilizacao.min || utilizacao > filters.utilizacao.max) {
      return false;
    }

    // Valor do limite
    if (card.limite_total < filters.valorMin || card.limite_total > filters.valorMax) {
      return false;
    }

    // Banco
    if (filters.bancos.length > 0 && !filters.bancos.includes(card.banco)) {
      return false;
    }

    return true;
  });
};

// Provider do Context
export const CreditCardsProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<CardFilters>({
    status: [],
    utilizacao: { min: 0, max: 100 },
    valorMin: 0,
    valorMax: Infinity,
    bancos: []
  });

  // Carregar dados iniciais
  useEffect(() => {
    const loadCards = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const savedCards = localStorage.getItem('finai_credit_cards');
        if (savedCards) {
          const parsedCards = JSON.parse(savedCards);
          // Converter dates no histórico
          const cardsWithDates = parsedCards.map((card: any) => ({
            ...card,
            proxima_fatura: {
              ...card.proxima_fatura,
              vencimento: new Date(card.proxima_fatura.vencimento)
            },
            historico: card.historico.map((h: any) => ({
              ...h,
              data: new Date(h.data)
            }))
          }));
          setCards(cardsWithDates);
        } else {
          setCards(mockCreditCards);
          localStorage.setItem('finai_credit_cards', JSON.stringify(mockCreditCards));
        }
      } catch (error) {
        toast({
          title: "Erro ao carregar cartões",
          description: "Usando dados padrão",
          variant: "destructive"
        });
        setCards(mockCreditCards);
      } finally {
        setIsLoading(false);
      }
    };

    loadCards();
  }, [toast]);

  // Persistir mudanças
  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem('finai_credit_cards', JSON.stringify(cards));
    }
  }, [cards]);

  // Monitoramento automático de limites
  useEffect(() => {
    const checkLimits = () => {
      cards.forEach(card => {
        const utilizacao = ((card.limite_total - card.limite_disponivel) / card.limite_total) * 100;
        
        if (utilizacao >= card.configuracoes.limiteBloqueio) {
          toast({
            title: "🚨 Cartão Bloqueado",
            description: `${card.nome}: Limite crítico atingido (${utilizacao.toFixed(0)}%)`,
            variant: "destructive"
          });
        } else if (utilizacao >= card.configuracoes.alertaLimite) {
          toast({
            title: "⚠️ Alerta de Limite",
            description: `${card.nome}: ${utilizacao.toFixed(0)}% do limite usado`
          });
        }
      });
    };

    // Verificar limites a cada 30 segundos
    const interval = setInterval(checkLimits, 30000);
    return () => clearInterval(interval);
  }, [cards, toast]);

  // Filtros aplicados
  const filteredCards = applyCardFilters(cards, filters);
  
  // Analytics calculadas
  const analytics = calculateCardAnalytics(filteredCards);

  // Operações CRUD
  const addCard = useCallback(async (newCard: Omit<CreditCard, 'id'>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const card: CreditCard = {
        ...newCard,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
      };

      setCards(prev => [...prev, card]);
      
      toast({
        title: "Cartão adicionado",
        description: `${card.nome} - Limite R$ ${card.limite_total.toLocaleString('pt-BR')}`
      });
    } catch (error) {
      toast({
        title: "Erro ao adicionar cartão",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateCard = useCallback(async (id: string, updates: Partial<CreditCard>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setCards(prev =>
        prev.map(card =>
          card.id === id ? { ...card, ...updates } : card
        )
      );
      
      toast({
        title: "Cartão atualizado",
        description: "Alterações salvas com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao atualizar cartão",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteCard = useCallback(async (id: string) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;

    const saldoDevedor = card.limite_total - card.limite_disponivel;
    if (saldoDevedor > 0) {
      toast({
        title: "Não é possível excluir",
        description: `Cartão possui saldo devedor de R$ ${saldoDevedor.toFixed(2)}`,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setCards(prev => prev.filter(card => card.id !== id));
      
      toast({
        title: "Cartão removido",
        description: "Cartão excluído com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao remover cartão",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [cards, toast]);

  const toggleCardStatus = useCallback(async (id: string) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;

    await updateCard(id, { ativo: !card.ativo });
  }, [cards, updateCard]);

  // Operações de limite
  const requestLimitIncrease = useCallback(async (id: string, novoLimite: number, justificativa: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simular processamento

      // Simular aprovação baseada no score
      const card = cards.find(c => c.id === id);
      if (!card) throw new Error('Cartão não encontrado');

      const aprovado = card.insights.pontuacao > 70 && novoLimite <= card.limite_total * 2;

      if (aprovado) {
        await updateCard(id, {
          limite_total: novoLimite,
          limite_disponivel: card.limite_disponivel + (novoLimite - card.limite_total)
        });

        toast({
          title: "🎉 Limite Aprovado",
          description: `Novo limite: R$ ${novoLimite.toLocaleString('pt-BR')}`
        });
      } else {
        toast({
          title: "❌ Limite Negado",
          description: "Não foi possível aprovar o aumento neste momento",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erro na solicitação",
        description: "Tente novamente mais tarde",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [cards, updateCard, toast]);

  const updateLimitSettings = useCallback(async (id: string, configuracoes: Partial<CreditCard['configuracoes']>) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;

    await updateCard(id, {
      configuracoes: { ...card.configuracoes, ...configuracoes }
    });
  }, [cards, updateCard]);

  // Gestão de faturas
  const getCurrentStatement = useCallback((cardId: string): FaturaDetalhada | null => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return null;

    // Simular fatura atual
    return {
      id: `fatura_${cardId}_${new Date().getMonth()}`,
      cartao_id: cardId,
      periodo: {
        inicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        fim: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)
      },
      valor_total: card.proxima_fatura.valor,
      valor_minimo: card.proxima_fatura.valor * 0.15,
      vencimento: card.proxima_fatura.vencimento,
      status: 'aberta',
      transacoes: card.historico.slice(0, 10).map((h, index) => ({
        id: `trans_${index}`,
        data: h.data,
        descricao: h.descricao,
        valor: h.valor,
        categoria: 'Diversos', // Simulado
        parcela: h.parcela
      })),
      parcelamentos: [
        {
          id: 'parc_1',
          descricao: 'Smart TV Samsung',
          valor_total: 1200.00,
          parcelas_restantes: 11,
          valor_parcela: 100.00
        }
      ],
      taxas: {}
    };
  }, [cards]);

  const payStatement = useCallback(async (cardId: string, valor: number, tipo: 'total' | 'minimo' | 'personalizado') => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const card = cards.find(c => c.id === cardId);
      if (!card) throw new Error('Cartão não encontrado');

      // Atualizar disponível do cartão
      const novoDisponivel = Math.min(card.limite_disponivel + valor, card.limite_total);
      
      await updateCard(cardId, {
        limite_disponivel: novoDisponivel,
        saldo_devedor: Math.max(card.saldo_devedor - valor, 0)
      });

      let tipoDescricao = '';
      switch (tipo) {
        case 'total': tipoDescricao = 'total da fatura'; break;
        case 'minimo': tipoDescricao = 'mínimo da fatura'; break;
        case 'personalizado': tipoDescricao = 'valor personalizado'; break;
      }

      toast({
        title: "💳 Fatura Paga",
        description: `${card.nome}: R$ ${valor.toFixed(2)} (${tipoDescricao})`
      });
    } catch (error) {
      toast({
        title: "Erro no pagamento",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [cards, updateCard, toast]);

  const getStatementHistory = useCallback((cardId: string): FaturaDetalhada[] => {
    // Simular histórico de faturas
    return Array.from({ length: 6 }, (_, i) => ({
      id: `fatura_${cardId}_${i}`,
      cartao_id: cardId,
      periodo: {
        inicio: new Date(new Date().getFullYear(), new Date().getMonth() - i - 1, 1),
        fim: new Date(new Date().getFullYear(), new Date().getMonth() - i, 0)
      },
      valor_total: 800 + Math.random() * 1000,
      valor_minimo: 0,
      vencimento: new Date(new Date().getFullYear(), new Date().getMonth() - i, 15),
      status: i === 0 ? 'aberta' : 'paga',
      transacoes: [],
      parcelamentos: [],
      taxas: {}
    }));
  }, []);

  // Análises de parcelamento
  const consolidateInstallments = useCallback(() => {
    // Simular consolidação de parcelamentos
    return [
      {
        descricao: 'Smart TV Samsung',
        cartoes: ['Nubank', 'Inter'],
        parcelas_total: 12,
        valor_mensal: 200.00,
        valor_restante: 2000.00
      },
      {
        descricao: 'Smartphone iPhone',
        cartoes: ['XP Investimentos'],
        parcelas_total: 10,
        valor_mensal: 180.00,
        valor_restante: 1440.00
      }
    ];
  }, []);

  const calculateBestPaymentStrategy = useCallback((valor: number) => {
    return cards
      .filter(card => card.ativo && card.limite_disponivel >= valor)
      .map(card => {
        // Simular diferentes estratégias de parcelamento
        const strategies = [
          { parcelas: 1, taxaJuros: 0 },
          { parcelas: 3, taxaJuros: 1.5 },
          { parcelas: 6, taxaJuros: 2.5 },
          { parcelas: 12, taxaJuros: 3.8 }
        ];

        return strategies.map(strategy => {
          const valorParcela = valor / strategy.parcelas;
          const custoTotal = valor * (1 + strategy.taxaJuros / 100);
          const economia = valor - custoTotal;

          return {
            cartao: card.nome,
            parcelas: strategy.parcelas,
            valor_parcela: valorParcela,
            custo_total: custoTotal,
            economia
          };
        });
      })
      .flat()
      .sort((a, b) => b.economia - a.economia)
      .slice(0, 5);
  }, [cards]);

  // Filtros
  const updateFilters = useCallback((newFilters: Partial<CardFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      status: [],
      utilizacao: { min: 0, max: 100 },
      valorMin: 0,
      valorMax: Infinity,
      bancos: []
    });
  }, []);

  const contextValue: CreditCardsContextType = {
    cards,
    filteredCards,
    analytics,
    filters,
    isLoading,
    addCard,
    updateCard,
    deleteCard,
    toggleCardStatus,
    requestLimitIncrease,
    updateLimitSettings,
    getCurrentStatement,
    payStatement,
    getStatementHistory,
    consolidateInstallments,
    calculateBestPaymentStrategy,
    updateFilters,
    clearFilters
  };

  return (
    <CreditCardsContext.Provider value={contextValue}>
      {children}
    </CreditCardsContext.Provider>
  );
};