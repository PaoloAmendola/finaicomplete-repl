import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { useTransactions } from './transactions-context';
import { useBills } from './bills-context';
import { useCreditCards } from './credit-cards-context';

// Tipos para analytics
export interface FinancialMetrics {
  patrimonio: {
    total: number;
    variacao: number;
    variacaoPercentual: number;
    breakdown: {
      contasCorrente: number;
      investimentos: number;
      carteira: number;
      outros: number;
    };
  };
  fluxoCaixa: {
    entradas: number;
    saidas: number;
    saldo: number;
    projecao30dias: number;
    tendencia: 'positiva' | 'negativa' | 'estavel';
  };
  gastosPorCategoria: Array<{
    categoria: string;
    valor: number;
    percentual: number;
    variacao: number;
    limite?: number;
    status: 'normal' | 'alerta' | 'excedido';
  }>;
  performance: {
    economiaVsMesAnterior: number;
    metasMensais: {
      cumpridas: number;
      total: number;
      percentual: number;
    };
    eficienciaGastos: number; // Score de 0-100
    saudeFinanceira: number; // Score de 0-100
  };
}

export interface TrendAnalysis {
  periodo: string;
  receitas: {
    valor: number;
    crescimento: number;
    previsao: number;
  };
  despesas: {
    valor: number;
    crescimento: number;
    previsao: number;
  };
  categorias: Array<{
    nome: string;
    atual: number;
    anterior: number;
    tendencia: 'alta' | 'baixa' | 'estavel';
    sazonalidade?: 'alta' | 'media' | 'baixa';
  }>;
  padroes: {
    diaMaisGasto: string;
    horaMaisGasto: string;
    categoriaEmergente: string;
    maior_economia_potencial: {
      categoria: string;
      valor: number;
    };
  };
}

export interface SmartInsights {
  id: string;
  tipo: 'economia' | 'investimento' | 'alerta' | 'oportunidade';
  titulo: string;
  descricao: string;
  valor_impacto: number;
  confianca: number; // 0-100
  urgencia: 'baixa' | 'media' | 'alta';
  acoes_sugeridas: Array<{
    texto: string;
    tipo: 'primaria' | 'secundaria';
    acao: string;
  }>;
  origem_dados: string[];
  criado_em: Date;
}

export interface ProjectionScenarios {
  conservador: {
    receita_mensal: number;
    gasto_mensal: number;
    economia_mensal: number;
    patrimonio_6m: number;
    patrimonio_1a: number;
  };
  realista: {
    receita_mensal: number;
    gasto_mensal: number;
    economia_mensal: number;
    patrimonio_6m: number;
    patrimonio_1a: number;
  };
  otimista: {
    receita_mensal: number;
    gasto_mensal: number;
    economia_mensal: number;
    patrimonio_6m: number;
    patrimonio_1a: number;
  };
}

interface AnalyticsContextType {
  // Métricas principais
  metrics: FinancialMetrics;
  trends: TrendAnalysis;
  insights: SmartInsights[];
  projections: ProjectionScenarios;
  isCalculating: boolean;

  // Análises específicas
  getCategoryAnalysis: (categoria: string, periodo: number) => {
    totalGasto: number;
    transacoes: number;
    mediaTransacao: number;
    tendencia: number;
    comparacaoMes: number;
    rankingGasto: number;
  };

  // Análises de padrões
  getSpendingPatterns: () => {
    horarios: Array<{ hora: number; valor: number; transacoes: number }>;
    diasSemana: Array<{ dia: string; valor: number; transacoes: number }>;
    sazonalidade: Array<{ mes: string; valor: number; anomalia: boolean }>;
  };

  // Simulações e projeções
  simulateScenario: (alteracoes: {
    receita_adicional?: number;
    corte_gastos?: { categoria: string; reducao: number }[];
    novo_investimento?: number;
  }) => ProjectionScenarios;

  // Detecção de anomalias
  detectAnomalies: () => Array<{
    tipo: 'gasto_alto' | 'receita_baixa' | 'categoria_nova' | 'frequencia_anomala';
    descricao: string;
    valor: number;
    confianca: number;
    recomendacao: string;
  }>;

  // Benchmarking
  getBenchmarks: () => {
    gasto_per_capita: { usuario: number; media_brasileira: number; posicao: 'acima' | 'abaixo' | 'na_media' };
    economia_taxa: { usuario: number; recomendado: number; gap: number };
    diversificacao: { score: number; areas_melhoria: string[] };
  };

  // Refresh dados
  refreshAnalytics: () => Promise<void>;
  generateInsights: () => Promise<void>;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics deve ser usado dentro de AnalyticsProvider');
  }
  return context;
};

// Provider do Context
export const AnalyticsProvider = ({ children }: { children: ReactNode }) => {
  const [isCalculating, setIsCalculating] = useState(false);
  const [insights, setInsights] = useState<SmartInsights[]>([]);
  const [lastCalculation, setLastCalculation] = useState<Date>(new Date());

  // Tentar acessar outros contexts (se disponíveis)
  let transactionsContext: any = null, billsContext: any = null, cardsContext: any = null;
  try {
    transactionsContext = useTransactions();
  } catch { /* Context não disponível */ }
  try {
    billsContext = useBills();
  } catch { /* Context não disponível */ }
  try {
    cardsContext = useCreditCards();
  } catch { /* Context não disponível */ }

  // Calcular métricas financeiras
  const calculateMetrics = useCallback((): FinancialMetrics => {
    const hoje = new Date();
    const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, hoje.getDate());

    // Simular dados quando contexts não estão disponíveis
    const transactions = transactionsContext?.transactions || [];
    const bills = billsContext?.bills || [];
    const cards = cardsContext?.cards || [];

    const patrimonioAtual = 15847.30;
    const patrimonioAnterior = 14523.80;
    const variacao = patrimonioAtual - patrimonioAnterior;
    const variacaoPercentual = (variacao / patrimonioAnterior) * 100;

    const receitasMes = transactions
      .filter((t: any) => t.type === 'income' && new Date(t.date) >= mesAnterior)
      .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

    const despesasMes = transactions
      .filter((t: any) => t.type === 'expense' && new Date(t.date) >= mesAnterior)
      .reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);

    // Categorias com análise de status
    const categorias = ['Alimentação', 'Transporte', 'Moradia', 'Entretenimento', 'Saúde'];
    const gastosPorCategoria = categorias.map(categoria => {
      const valor = transactions
        .filter((t: any) => t.category === categoria && t.type === 'expense')
        .reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);

      const limite = categoria === 'Alimentação' ? 1000 : 
                   categoria === 'Transporte' ? 500 : 
                   categoria === 'Entretenimento' ? 300 : 800;

      const percentual = despesasMes > 0 ? (valor / despesasMes) * 100 : 0;
      const utilizacao = (valor / limite) * 100;
      
      let status: 'normal' | 'alerta' | 'excedido' = 'normal';
      if (utilizacao >= 100) status = 'excedido';
      else if (utilizacao >= 80) status = 'alerta';

      return {
        categoria,
        valor,
        percentual,
        variacao: Math.random() * 40 - 20, // -20% a +20%
        limite,
        status
      };
    });

    return {
      patrimonio: {
        total: patrimonioAtual,
        variacao,
        variacaoPercentual,
        breakdown: {
          contasCorrente: 2847.30,
          investimentos: 8950.00,
          carteira: 150.00,
          outros: 3900.00
        }
      },
      fluxoCaixa: {
        entradas: receitasMes || 5500.00,
        saidas: despesasMes || 3890.50,
        saldo: (receitasMes || 5500.00) - (despesasMes || 3890.50),
        projecao30dias: 1609.50,
        tendencia: 'positiva'
      },
      gastosPorCategoria,
      performance: {
        economiaVsMesAnterior: 234.80,
        metasMensais: {
          cumpridas: 3,
          total: 5,
          percentual: 60
        },
        eficienciaGastos: 78,
        saudeFinanceira: 85
      }
    };
  }, [transactionsContext, billsContext, cardsContext]);

  // Calcular análise de tendências
  const calculateTrends = useCallback((): TrendAnalysis => {
    return {
      periodo: 'Últimos 3 meses',
      receitas: {
        valor: 16500.00,
        crescimento: 8.5,
        previsao: 5650.00
      },
      despesas: {
        valor: 11670.00,
        crescimento: -2.3,
        previsao: 3820.00
      },
      categorias: [
        {
          nome: 'Alimentação',
          atual: 890.50,
          anterior: 1050.20,
          tendencia: 'baixa',
          sazonalidade: 'media'
        },
        {
          nome: 'Transporte',
          atual: 320.80,
          anterior: 280.90,
          tendencia: 'alta',
          sazonalidade: 'baixa'
        },
        {
          nome: 'Entretenimento',
          atual: 450.00,
          anterior: 320.00,
          tendencia: 'alta',
          sazonalidade: 'alta'
        }
      ],
      padroes: {
        diaMaisGasto: 'Sexta-feira',
        horaMaisGasto: '19:00',
        categoriaEmergente: 'Streaming',
        maior_economia_potencial: {
          categoria: 'Assinaturas',
          valor: 127.50
        }
      }
    };
  }, []);

  // Gerar insights inteligentes
  const generateSmartInsights = useCallback((): SmartInsights[] => {
    const agora = new Date();
    
    return [
      {
        id: '1',
        tipo: 'economia',
        titulo: 'Oportunidade: Cancelar Assinaturas Não Usadas',
        descricao: 'Detectamos 3 assinaturas sem uso nos últimos 45 dias que custam R$ 97/mês. Cancelando, você economizaria R$ 1.164 por ano.',
        valor_impacto: 1164,
        confianca: 95,
        urgencia: 'media',
        acoes_sugeridas: [
          { texto: 'Cancelar Agora', tipo: 'primaria', acao: 'cancel_subscriptions' },
          { texto: 'Analisar Uso', tipo: 'secundaria', acao: 'analyze_usage' }
        ],
        origem_dados: ['transactions', 'patterns'],
        criado_em: agora
      },
      {
        id: '2',
        tipo: 'investimento',
        titulo: 'Potencial: Reserva de Emergência Completa',
        descricao: 'Com sua economia atual de R$ 1.609/mês, você pode completar sua reserva de emergência em 4 meses (6x seus gastos).',
        valor_impacto: 23340,
        confianca: 87,
        urgencia: 'alta',
        acoes_sugeridas: [
          { texto: 'Configurar Automação', tipo: 'primaria', acao: 'setup_automation' },
          { texto: 'Ver Simulação', tipo: 'secundaria', acao: 'view_simulation' }
        ],
        origem_dados: ['cashflow', 'goals'],
        criado_em: agora
      },
      {
        id: '3',
        tipo: 'alerta',
        titulo: 'Atenção: Gasto em Alimentação Subindo',
        descricao: 'Seus gastos com alimentação aumentaram 35% vs mês passado. Principais causas: delivery (+89%) e restaurantes (+45%).',
        valor_impacto: 312.50,
        confianca: 92,
        urgencia: 'media',
        acoes_sugeridas: [
          { texto: 'Definir Limite', tipo: 'primaria', acao: 'set_food_limit' },
          { texto: 'Ver Detalhes', tipo: 'secundaria', acao: 'view_food_analysis' }
        ],
        origem_dados: ['transactions', 'categories'],
        criado_em: agora
      },
      {
        id: '4',
        tipo: 'oportunidade',
        titulo: 'Cashback: Troque de Cartão e Ganhe Mais',
        descricao: 'Com seu perfil de gastos, um cartão com 2% cashback geraria R$ 74/mês extras. ROI em 3 meses.',
        valor_impacto: 888,
        confianca: 78,
        urgencia: 'baixa',
        acoes_sugeridas: [
          { texto: 'Ver Cartões', tipo: 'primaria', acao: 'compare_cards' },
          { texto: 'Simular Cashback', tipo: 'secundaria', acao: 'simulate_cashback' }
        ],
        origem_dados: ['cards', 'spending_patterns'],
        criado_em: agora
      }
    ];
  }, []);

  // Estados
  const [metrics, setMetrics] = useState<FinancialMetrics>(() => calculateMetrics());
  const [trends, setTrends] = useState<TrendAnalysis>(() => calculateTrends());
  const [projections, setProjections] = useState<ProjectionScenarios>({
    conservador: {
      receita_mensal: 5200.00,
      gasto_mensal: 4100.00,
      economia_mensal: 1100.00,
      patrimonio_6m: 22447.30,
      patrimonio_1a: 28647.30
    },
    realista: {
      receita_mensal: 5500.00,
      gasto_mensal: 3890.00,
      economia_mensal: 1610.00,
      patrimonio_6m: 25507.30,
      patrimonio_1a: 35167.30
    },
    otimista: {
      receita_mensal: 6000.00,
      gasto_mensal: 3500.00,
      economia_mensal: 2500.00,
      patrimonio_6m: 30847.30,
      patrimonio_1a: 45847.30
    }
  });

  // Inicializar insights
  useEffect(() => {
    const savedInsights = localStorage.getItem('finai_insights');
    if (savedInsights) {
      const parsedInsights = JSON.parse(savedInsights);
      const insightsWithDates = parsedInsights.map((insight: any) => ({
        ...insight,
        criado_em: new Date(insight.criado_em)
      }));
      setInsights(insightsWithDates);
    } else {
      const initialInsights = generateSmartInsights();
      setInsights(initialInsights);
      localStorage.setItem('finai_insights', JSON.stringify(initialInsights));
    }
  }, []);

  // Auto-refresh de métricas
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(calculateMetrics());
      setTrends(calculateTrends());
      setLastCalculation(new Date());
    }, 60000); // Atualizar a cada minuto

    return () => clearInterval(interval);
  }, [calculateMetrics, calculateTrends]);

  // Persistir insights
  useEffect(() => {
    if (insights.length > 0) {
      localStorage.setItem('finai_insights', JSON.stringify(insights));
    }
  }, [insights]);

  // Análises específicas
  const getCategoryAnalysis = useCallback((categoria: string, periodo: number) => {
    const transactions = transactionsContext?.transactions || [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - periodo);

    const categoryTransactions = transactions.filter((t: any) => 
      t.category === categoria && 
      t.type === 'expense' &&
      new Date(t.date) >= cutoffDate
    );

    const totalGasto = categoryTransactions.reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);
    const transacoesCount = categoryTransactions.length;
    const mediaTransacao = transacoesCount > 0 ? totalGasto / transacoesCount : 0;

    // Comparar com período anterior
    const previousCutoff = new Date(cutoffDate);
    previousCutoff.setDate(previousCutoff.getDate() - periodo);
    
    const previousTransactions = transactions.filter((t: any) => 
      t.category === categoria && 
      t.type === 'expense' &&
      new Date(t.date) >= previousCutoff &&
      new Date(t.date) < cutoffDate
    );

    const previousTotal = previousTransactions.reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);
    const comparacaoMes = previousTotal > 0 ? ((totalGasto - previousTotal) / previousTotal) * 100 : 0;

    // Ranking vs outras categorias
    const allCategories = ['Alimentação', 'Transporte', 'Moradia', 'Entretenimento', 'Saúde'];
    const categoryTotals = allCategories.map(cat => {
      return transactions
        .filter((t: any) => t.category === cat && t.type === 'expense' && new Date(t.date) >= cutoffDate)
        .reduce((sum: number, t: any) => sum + Math.abs(parseFloat(t.amount)), 0);
    });
    
    const sortedTotals = categoryTotals.sort((a, b) => b - a);
    const rankingGasto = sortedTotals.indexOf(totalGasto) + 1;

    return {
      totalGasto,
      transacoes: transacoesCount,
      mediaTransacao,
      tendencia: comparacaoMes,
      comparacaoMes,
      rankingGasto
    };
  }, [transactionsContext]);

  // Padrões de gastos
  const getSpendingPatterns = useCallback(() => {
    const transactions = transactionsContext?.transactions || [];
    
    // Padrões por horário (simulado)
    const horarios = Array.from({ length: 24 }, (_, hora) => ({
      hora,
      valor: Math.random() * 200 + 50,
      transacoes: Math.floor(Math.random() * 10 + 1)
    }));

    // Padrões por dia da semana
    const diasSemana = [
      'Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'
    ].map(dia => ({
      dia,
      valor: Math.random() * 400 + 100,
      transacoes: Math.floor(Math.random() * 15 + 5)
    }));

    // Sazonalidade mensal
    const meses = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];
    
    const sazonalidade = meses.map(mes => {
      const valor = Math.random() * 1000 + 2000;
      const anomalia = Math.random() > 0.8; // 20% chance de anomalia
      
      return { mes, valor, anomalia };
    });

    return { horarios, diasSemana, sazonalidade };
  }, [transactionsContext]);

  // Simulações de cenários
  const simulateScenario = useCallback((alteracoes: {
    receita_adicional?: number;
    corte_gastos?: { categoria: string; reducao: number }[];
    novo_investimento?: number;
  }): ProjectionScenarios => {
    const baseReceita = 5500.00;
    const baseGastos = 3890.00;
    const baseEconomia = baseReceita - baseGastos;

    // Aplicar alterações
    const novaReceita = baseReceita + (alteracoes.receita_adicional || 0);
    const reducaoGastos = alteracoes.corte_gastos?.reduce((sum, corte) => sum + corte.reducao, 0) || 0;
    const novosGastos = baseGastos - reducaoGastos;
    const novaEconomia = novaReceita - novosGastos;

    // Calcular cenários
    const conservador = {
      receita_mensal: novaReceita * 0.9,
      gasto_mensal: novosGastos * 1.1,
      economia_mensal: novaEconomia * 0.8,
      patrimonio_6m: 15847.30 + (novaEconomia * 0.8 * 6),
      patrimonio_1a: 15847.30 + (novaEconomia * 0.8 * 12)
    };

    const realista = {
      receita_mensal: novaReceita,
      gasto_mensal: novosGastos,
      economia_mensal: novaEconomia,
      patrimonio_6m: 15847.30 + (novaEconomia * 6),
      patrimonio_1a: 15847.30 + (novaEconomia * 12)
    };

    const otimista = {
      receita_mensal: novaReceita * 1.1,
      gasto_mensal: novosGastos * 0.9,
      economia_mensal: novaEconomia * 1.2,
      patrimonio_6m: 15847.30 + (novaEconomia * 1.2 * 6),
      patrimonio_1a: 15847.30 + (novaEconomia * 1.2 * 12)
    };

    return { conservador, realista, otimista };
  }, []);

  // Detecção de anomalias
  const detectAnomalies = useCallback(() => {
    return [
      {
        tipo: 'gasto_alto' as const,
        descricao: 'Gasto 300% acima da média em "Uber Eats - Sushi Premium"',
        valor: 189.90,
        confianca: 94,
        recomendacao: 'Verificar se o gasto foi intencional'
      },
      {
        tipo: 'frequencia_anomala' as const,
        descricao: '8 transações em farmácia em 3 dias (normal: 2/mês)',
        valor: 234.50,
        confianca: 88,
        recomendacao: 'Verificar necessidade médica ou possível fraude'
      },
      {
        tipo: 'categoria_nova' as const,
        descricao: 'Nova categoria "Cripto" detectada com R$ 500 em movimentação',
        valor: 500.00,
        confianca: 76,
        recomendacao: 'Considerar criar orçamento específico para investimentos'
      }
    ];
  }, []);

  // Benchmarks comparativos
  const getBenchmarks = useCallback(() => {
    return {
      gasto_per_capita: {
        usuario: 3890.00,
        media_brasileira: 3200.00,
        posicao: 'acima' as const
      },
      economia_taxa: {
        usuario: 29.3, // % da renda economizada
        recomendado: 20.0,
        gap: 9.3
      },
      diversificacao: {
        score: 72,
        areas_melhoria: ['Investimentos', 'Renda Extra', 'Gastos Essenciais']
      }
    };
  }, []);

  // Refresh completo dos analytics
  const refreshAnalytics = useCallback(async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simular processamento pesado
      
      setMetrics(calculateMetrics());
      setTrends(calculateTrends());
      setLastCalculation(new Date());
      
    } catch (error) {
      console.error('Erro ao atualizar analytics:', error);
    } finally {
      setIsCalculating(false);
    }
  }, [calculateMetrics, calculateTrends]);

  // Gerar novos insights
  const generateInsights = useCallback(async () => {
    setIsCalculating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newInsights = generateSmartInsights();
      setInsights(newInsights);
      
    } catch (error) {
      console.error('Erro ao gerar insights:', error);
    } finally {
      setIsCalculating(false);
    }
  }, []);

  // Estados computados (usar estados do useState, não recalcular)
  const currentMetrics = metrics;
  const currentTrends = trends;

  const contextValue: AnalyticsContextType = {
    metrics: currentMetrics,
    trends: currentTrends,
    insights,
    projections,
    isCalculating,
    getCategoryAnalysis,
    getSpendingPatterns,
    simulateScenario,
    detectAnomalies,
    getBenchmarks,
    refreshAnalytics,
    generateInsights
  };

  return (
    <AnalyticsContext.Provider value={contextValue}>
      {children}
    </AnalyticsContext.Provider>
  );
};