import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';

// Tipos para custos fixos
export interface RecurringCost {
  id: string;
  nome: string;
  valor: number;
  categoria: string;
  frequencia: 'semanal' | 'quinzenal' | 'mensal' | 'bimestral' | 'trimestral' | 'semestral' | 'anual';
  dia_vencimento: number;
  ativo: boolean;
  proxima_cobranca: Date;
  metodo_pagamento: 'debito_automatico' | 'cartao_credito' | 'boleto' | 'pix' | 'dinheiro';
  conta_origem?: string;
  cartao_id?: string;
  fornecedor: {
    nome: string;
    categoria_servico: string;
    contato?: string;
    site?: string;
  };
  configuracoes: {
    reajuste_automatico: boolean;
    indexador?: 'IPCA' | 'IGP-M' | 'personalizado';
    limite_reajuste?: number;
    notificacao_reajuste: boolean;
  };
  historico: Array<{
    data: Date;
    valor_cobrado: number;
    valor_pago: number;
    status: 'pago' | 'cancelado' | 'falhou';
    metodo_usado: string;
    dias_atraso?: number;
  }>;
  analytics: {
    valor_total_pago: number;
    numero_cobrancas: number;
    pontualidade: number; // % pagamentos no prazo
    variacao_preco: number; // % variação vs primeiro pagamento
    economia_potencial?: number;
  };
}

export interface PatternDetection {
  id: string;
  tipo: 'duplicacao' | 'valor_anomalo' | 'frequencia_irregular' | 'categoria_errada';
  descricao: string;
  custos_afetados: string[];
  impacto_financeiro: number;
  confianca: number;
  acoes_sugeridas: Array<{
    acao: string;
    descricao: string;
    economia_estimada?: number;
  }>;
  detectado_em: Date;
}

export interface CostOptimization {
  categoria: string;
  custos_analisados: number;
  economia_total_possivel: number;
  otimizacoes: Array<{
    custo_id: string;
    tipo_otimizacao: 'cancelar' | 'trocar_plano' | 'negociar_desconto' | 'mudar_fornecedor';
    economia_mensal: number;
    dificuldade: 'facil' | 'media' | 'dificil';
    prazo_implementacao: string;
    passos: string[];
  }>;
}

interface RecurringContextType {
  // Estado principal
  recurringCosts: RecurringCost[];
  patterns: PatternDetection[];
  optimizations: CostOptimization[];
  isLoading: boolean;

  // Operações CRUD
  addRecurringCost: (cost: Omit<RecurringCost, 'id'>) => Promise<void>;
  updateRecurringCost: (id: string, updates: Partial<RecurringCost>) => Promise<void>;
  deleteRecurringCost: (id: string) => Promise<void>;
  pauseRecurringCost: (id: string, periodo: number) => Promise<void>; // pausar por X meses

  // Análises de padrões  
  detectDuplicates: () => PatternDetection[];
  analyzePriceVariations: () => PatternDetection[];
  findCategoryMismatches: () => PatternDetection[];

  // Otimizações
  generateOptimizations: () => Promise<CostOptimization[]>;
  applOptimization: (costId: string, optimizationType: string) => Promise<void>;

  // Projeções
  calculateYearlyProjection: () => {
    total_anual: number;
    por_categoria: Record<string, number>;
    crescimento_esperado: number;
    economia_possivel: number;
  };

  // Gestão automática
  processUpcomingCharges: () => Array<{
    cost: RecurringCost;
    days_until: number;
    auto_pay: boolean;
  }>;
  updatePaymentMethods: (updates: Array<{ costId: string; newMethod: string }>) => Promise<void>;
}

const RecurringContext = createContext<RecurringContextType | undefined>(undefined);

export const useRecurring = () => {
  const context = useContext(RecurringContext);
  if (!context) {
    throw new Error('useRecurring deve ser usado dentro de RecurringProvider');
  }
  return context;
};

// Dados mock
const mockRecurringCosts: RecurringCost[] = [
  {
    id: '1',
    nome: 'Netflix Premium',
    valor: 45.90,
    categoria: 'Entretenimento',
    frequencia: 'mensal',
    dia_vencimento: 15,
    ativo: true,
    proxima_cobranca: new Date('2024-12-15'),
    metodo_pagamento: 'cartao_credito',
    cartao_id: 'nubank',
    fornecedor: {
      nome: 'Netflix Brasil',
      categoria_servico: 'Streaming',
      site: 'netflix.com'
    },
    configuracoes: {
      reajuste_automatico: true,
      indexador: 'IPCA',
      limite_reajuste: 10,
      notificacao_reajuste: true
    },
    historico: [
      { data: new Date('2024-11-15'), valor_cobrado: 45.90, valor_pago: 45.90, status: 'pago', metodo_usado: 'cartao_credito' },
      { data: new Date('2024-10-15'), valor_cobrado: 43.90, valor_pago: 43.90, status: 'pago', metodo_usado: 'cartao_credito' }
    ],
    analytics: {
      valor_total_pago: 523.80,
      numero_cobrancas: 12,
      pontualidade: 100,
      variacao_preco: 4.6
    }
  },
  {
    id: '2',
    nome: 'Spotify Premium',
    valor: 21.90,
    categoria: 'Entretenimento',
    frequencia: 'mensal',
    dia_vencimento: 8,
    ativo: true,
    proxima_cobranca: new Date('2024-12-08'),
    metodo_pagamento: 'debito_automatico',
    conta_origem: 'Nubank Conta',
    fornecedor: {
      nome: 'Spotify Brasil',
      categoria_servico: 'Música',
      site: 'spotify.com'
    },
    configuracoes: {
      reajuste_automatico: true,
      notificacao_reajuste: true
    },
    historico: [
      { data: new Date('2024-11-08'), valor_cobrado: 21.90, valor_pago: 21.90, status: 'pago', metodo_usado: 'debito_automatico' }
    ],
    analytics: {
      valor_total_pago: 262.80,
      numero_cobrancas: 12,
      pontualidade: 100,
      variacao_preco: 0
    }
  },
  {
    id: '3',
    nome: 'Academia Smart Fit',
    valor: 89.90,
    categoria: 'Saúde',
    frequencia: 'mensal',
    dia_vencimento: 10,
    ativo: true,
    proxima_cobranca: new Date('2024-12-10'),
    metodo_pagamento: 'debito_automatico',
    conta_origem: 'Inter Conta',
    fornecedor: {
      nome: 'Smart Fit',
      categoria_servico: 'Academia',
      contato: '0800-555-0199'
    },
    configuracoes: {
      reajuste_automatico: true,
      indexador: 'IPCA',
      limite_reajuste: 15,
      notificacao_reajuste: true
    },
    historico: [
      { data: new Date('2024-11-10'), valor_cobrado: 89.90, valor_pago: 89.90, status: 'pago', metodo_usado: 'debito_automatico' },
      { data: new Date('2024-10-10'), valor_cobrado: 85.90, valor_pago: 85.90, status: 'pago', metodo_usado: 'debito_automatico' }
    ],
    analytics: {
      valor_total_pago: 1034.80,
      numero_cobrancas: 12,
      pontualidade: 100,
      variacao_preco: 4.7,
      economia_potencial: 20.00 // Se trocar para plano básico
    }
  }
];

// Provider do Context
export const RecurringProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [recurringCosts, setRecurringCosts] = useState<RecurringCost[]>([]);
  const [patterns, setPatterns] = useState<PatternDetection[]>([]);
  const [optimizations, setOptimizations] = useState<CostOptimization[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Carregar dados iniciais
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        
        // Carregar custos recorrentes
        const savedCosts = localStorage.getItem('finai_recurring_costs');
        if (savedCosts) {
          const parsedCosts = JSON.parse(savedCosts);
          const costsWithDates = parsedCosts.map((cost: any) => ({
            ...cost,
            proxima_cobranca: new Date(cost.proxima_cobranca),
            historico: cost.historico.map((h: any) => ({
              ...h,
              data: new Date(h.data)
            }))
          }));
          setRecurringCosts(costsWithDates);
        } else {
          setRecurringCosts(mockRecurringCosts);
          localStorage.setItem('finai_recurring_costs', JSON.stringify(mockRecurringCosts));
        }

        // Detectar padrões automaticamente
        setTimeout(() => {
          detectAllPatterns();
        }, 1000);

      } catch (error) {
        toast({
          title: "Erro ao carregar custos fixos",
          description: "Usando dados padrão",
          variant: "destructive"
        });
        setRecurringCosts(mockRecurringCosts);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [toast]);

  // Persistir mudanças
  useEffect(() => {
    if (recurringCosts.length > 0) {
      localStorage.setItem('finai_recurring_costs', JSON.stringify(recurringCosts));
    }
  }, [recurringCosts]);

  // Jobs automáticos para detectar padrões
  useEffect(() => {
    const interval = setInterval(() => {
      detectAllPatterns();
      generateOptimizations();
    }, 120000); // A cada 2 minutos

    return () => clearInterval(interval);
  }, [recurringCosts]);

  // Operações CRUD
  const addRecurringCost = useCallback(async (newCost: Omit<RecurringCost, 'id'>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const cost: RecurringCost = {
        ...newCost,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        analytics: {
          valor_total_pago: 0,
          numero_cobrancas: 0,
          pontualidade: 100,
          variacao_preco: 0
        }
      };

      setRecurringCosts(prev => [...prev, cost]);
      
      toast({
        title: "Custo fixo adicionado",
        description: `${cost.nome} - R$ ${cost.valor.toFixed(2)}/${cost.frequencia}`
      });
    } catch (error) {
      toast({
        title: "Erro ao adicionar custo fixo",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateRecurringCost = useCallback(async (id: string, updates: Partial<RecurringCost>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setRecurringCosts(prev =>
        prev.map(cost =>
          cost.id === id ? { ...cost, ...updates } : cost
        )
      );
      
      toast({
        title: "Custo fixo atualizado",
        description: "Alterações salvas com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao atualizar custo fixo",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteRecurringCost = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      
      setRecurringCosts(prev => prev.filter(cost => cost.id !== id));
      
      toast({
        title: "Custo fixo removido",
        description: "Custo excluído com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao remover custo fixo",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const pauseRecurringCost = useCallback(async (id: string, periodo: number) => {
    const cost = recurringCosts.find(c => c.id === id);
    if (!cost) return;

    // Calcular nova data de reativação
    const novaData = new Date(cost.proxima_cobranca);
    novaData.setMonth(novaData.getMonth() + periodo);

    await updateRecurringCost(id, {
      ativo: false,
      proxima_cobranca: novaData
    });

    toast({
      title: `${cost.nome} pausado`,
      description: `Reativação automática em ${periodo} mês${periodo > 1 ? 'es' : ''}`
    });
  }, [recurringCosts, updateRecurringCost, toast]);

  // Análises de padrões
  const detectDuplicates = useCallback((): PatternDetection[] => {
    const duplicates: PatternDetection[] = [];
    
    // Detectar serviços similares
    const streamingServices = recurringCosts.filter(c => 
      c.fornecedor.categoria_servico === 'Streaming' && c.ativo
    );

    if (streamingServices.length > 2) {
      duplicates.push({
        id: 'dup_streaming',
        tipo: 'duplicacao',
        descricao: `${streamingServices.length} serviços de streaming ativos`,
        custos_afetados: streamingServices.map(s => s.id),
        impacto_financeiro: streamingServices.reduce((sum, s) => sum + s.valor, 0),
        confianca: 85,
        acoes_sugeridas: [
          {
            acao: 'consolidar',
            descricao: 'Manter apenas 1-2 serviços principais',
            economia_estimada: streamingServices.slice(2).reduce((sum, s) => sum + s.valor, 0)
          }
        ],
        detectado_em: new Date()
      });
    }

    return duplicates;
  }, [recurringCosts]);

  const analyzePriceVariations = useCallback((): PatternDetection[] => {
    const variations: PatternDetection[] = [];

    recurringCosts.forEach(cost => {
      if (cost.analytics.variacao_preco > 20) {
        variations.push({
          id: `var_${cost.id}`,
          tipo: 'valor_anomalo',
          descricao: `${cost.nome}: preço subiu ${cost.analytics.variacao_preco.toFixed(1)}% vs início`,
          custos_afetados: [cost.id],
          impacto_financeiro: cost.valor * (cost.analytics.variacao_preco / 100),
          confianca: 92,
          acoes_sugeridas: [
            {
              acao: 'negociar',
              descricao: 'Negociar desconto ou trocar de plano',
              economia_estimada: cost.valor * 0.1
            },
            {
              acao: 'comparar',
              descricao: 'Comparar com concorrentes',
              economia_estimada: cost.valor * 0.15
            }
          ],
          detectado_em: new Date()
        });
      }
    });

    return variations;
  }, [recurringCosts]);

  const findCategoryMismatches = useCallback((): PatternDetection[] => {
    // Simulação de categorização errada
    return [
      {
        id: 'cat_mismatch_1',
        tipo: 'categoria_errada',
        descricao: 'iFood cadastrado como "Transporte" - deveria ser "Alimentação"',
        custos_afetados: ['cost_ifood'],
        impacto_financeiro: 0,
        confianca: 95,
        acoes_sugeridas: [
          {
            acao: 'recategorizar',
            descricao: 'Corrigir categoria automaticamente'
          }
        ],
        detectado_em: new Date()
      }
    ];
  }, []);

  // Detectar todos os padrões
  const detectAllPatterns = useCallback(() => {
    const allPatterns = [
      ...detectDuplicates(),
      ...analyzePriceVariations(),
      ...findCategoryMismatches()
    ];
    setPatterns(allPatterns);
  }, [detectDuplicates, analyzePriceVariations, findCategoryMismatches]);

  // Gerar otimizações
  const generateOptimizations = useCallback(async (): Promise<CostOptimization[]> => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      const optimizationsByCategory: Record<string, CostOptimization> = {};

      recurringCosts.forEach(cost => {
        if (!optimizationsByCategory[cost.categoria]) {
          optimizationsByCategory[cost.categoria] = {
            categoria: cost.categoria,
            custos_analisados: 0,
            economia_total_possivel: 0,
            otimizacoes: []
          };
        }

        const categoryOpt = optimizationsByCategory[cost.categoria];
        categoryOpt.custos_analisados++;

        // Análise específica por custo
        if (cost.analytics.economia_potencial && cost.analytics.economia_potencial > 0) {
          categoryOpt.otimizacoes.push({
            custo_id: cost.id,
            tipo_otimizacao: 'trocar_plano',
            economia_mensal: cost.analytics.economia_potencial,
            dificuldade: 'facil',
            prazo_implementacao: '1 semana',
            passos: [
              'Comparar planos disponíveis',
              'Verificar benefícios inclusos',
              'Fazer a troca online',
              'Confirmar mudança'
            ]
          });
          categoryOpt.economia_total_possivel += cost.analytics.economia_potencial;
        }

        // Detectar serviços não utilizados
        if (cost.fornecedor.categoria_servico === 'Streaming' && Math.random() > 0.7) {
          categoryOpt.otimizacoes.push({
            custo_id: cost.id,
            tipo_otimizacao: 'cancelar',
            economia_mensal: cost.valor,
            dificuldade: 'facil',
            prazo_implementacao: 'Imediato',
            passos: [
              'Verificar uso nos últimos 30 dias',
              'Baixar conteúdo importante',
              'Cancelar assinatura',
              'Confirmar cancelamento'
            ]
          });
          categoryOpt.economia_total_possivel += cost.valor;
        }
      });

      const optimizationsList = Object.values(optimizationsByCategory);
      setOptimizations(optimizationsList);
      return optimizationsList;

    } catch (error) {
      toast({
        title: "Erro ao gerar otimizações",
        description: "Tente novamente",
        variant: "destructive"
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [recurringCosts, toast]);

  const applyOptimization = useCallback(async (costId: string, optimizationType: string) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      const cost = recurringCosts.find(c => c.id === costId);
      if (!cost) throw new Error('Custo não encontrado');

      switch (optimizationType) {
        case 'cancelar':
          await updateRecurringCost(costId, { ativo: false });
          toast({
            title: "Assinatura cancelada",
            description: `${cost.nome} cancelado com sucesso. Economia: R$ ${cost.valor.toFixed(2)}/mês`
          });
          break;

        case 'trocar_plano':
          const novoValor = cost.valor * 0.8; // 20% de desconto simulado
          await updateRecurringCost(costId, { valor: novoValor });
          toast({
            title: "Plano alterado",
            description: `${cost.nome} - Economia: R$ ${(cost.valor - novoValor).toFixed(2)}/mês`
          });
          break;

        case 'negociar_desconto':
          const valorDesconto = cost.valor * 0.9; // 10% de desconto
          await updateRecurringCost(costId, { valor: valorDesconto });
          toast({
            title: "Desconto negociado",
            description: `${cost.nome} - Novo valor: R$ ${valorDesconto.toFixed(2)}/mês`
          });
          break;
      }

      // Atualizar padrões após otimização
      detectAllPatterns();
      
    } catch (error) {
      toast({
        title: "Erro ao aplicar otimização",
        description: "Tente novamente",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [recurringCosts, updateRecurringCost, toast, detectAllPatterns]);

  // Projeções anuais
  const calculateYearlyProjection = useCallback(() => {
    const totalAnual = recurringCosts
      .filter(cost => cost.ativo)
      .reduce((sum, cost) => {
        const frequenciaMultiplicador = {
          'semanal': 52,
          'quinzenal': 26,
          'mensal': 12,
          'bimestral': 6,
          'trimestral': 4,
          'semestral': 2,
          'anual': 1
        };
        
        return sum + (cost.valor * frequenciaMultiplicador[cost.frequencia]);
      }, 0);

    // Agrupar por categoria
    const porCategoria: Record<string, number> = {};
    recurringCosts.filter(c => c.ativo).forEach(cost => {
      const multiplicador = {
        'semanal': 52, 'quinzenal': 26, 'mensal': 12, 
        'bimestral': 6, 'trimestral': 4, 'semestral': 2, 'anual': 1
      }[cost.frequencia];
      
      porCategoria[cost.categoria] = (porCategoria[cost.categoria] || 0) + (cost.valor * multiplicador);
    });

    const economiasPossive = recurringCosts
      .filter(c => c.analytics.economia_potencial)
      .reduce((sum, c) => sum + (c.analytics.economia_potencial! * 12), 0);

    return {
      total_anual: totalAnual,
      por_categoria: porCategoria,
      crescimento_esperado: 5.2, // % IPCA estimado
      economia_possivel: economiasPossive
    };
  }, [recurringCosts]);

  // Próximas cobranças
  const processUpcomingCharges = useCallback(() => {
    const hoje = new Date();
    
    return recurringCosts
      .filter(cost => cost.ativo)
      .map(cost => {
        const daysUntil = Math.ceil((cost.proxima_cobranca.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
        const autoPay = cost.metodo_pagamento === 'debito_automatico' || cost.metodo_pagamento === 'cartao_credito';
        
        return {
          cost,
          days_until: daysUntil,
          auto_pay: autoPay
        };
      })
      .filter(item => item.days_until <= 30) // Próximos 30 dias
      .sort((a, b) => a.days_until - b.days_until);
  }, [recurringCosts]);

  // Atualizar métodos de pagamento em lote
  const updatePaymentMethods = useCallback(async (updates: Array<{ costId: string; newMethod: string }>) => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      for (const update of updates) {
        const cost = recurringCosts.find(c => c.id === update.costId);
        if (cost) {
          await updateRecurringCost(update.costId, {
            metodo_pagamento: update.newMethod as any
          });
        }
      }

      toast({
        title: "Métodos atualizados",
        description: `${updates.length} custos fixos atualizados`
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
  }, [recurringCosts, updateRecurringCost, toast]);

  const contextValue: RecurringContextType = {
    recurringCosts,
    patterns,
    optimizations,
    isLoading,
    addRecurringCost,
    updateRecurringCost,
    deleteRecurringCost,
    pauseRecurringCost,
    detectDuplicates,
    analyzePriceVariations,
    findCategoryMismatches,
    generateOptimizations,
    applyOptimization: applyOptimization,
    calculateYearlyProjection,
    processUpcomingCharges,
    updatePaymentMethods
  };

  return (
    <RecurringContext.Provider value={contextValue}>
      {children}
    </RecurringContext.Provider>
  );
};