// Utilitários para cálculos de parcelamento e fatura

export interface Parcela {
  numero_parcela: number;
  valor_parcela: number;
  data_vencimento: Date;
  status: 'paga' | 'pendente' | 'vencida' | 'programada';
  paid_at?: Date;
  dias_em_atraso?: number;
  valor_com_juros?: number;
  valor_multa?: number;
}

export interface CompraParcelada {
  id: string;
  descricao: string;
  valor_total: number;
  numero_parcelas: number;
  categoria: string;
  data_compra: Date;
  cartao_id: string;
  parcelas: Parcela[];
  loja?: string;
  tipo_compra?: 'online' | 'presencial';
}

export interface Cartao {
  id: string;
  nome: string;
  banco: string;
  ultimos_digitos: string;
  limite_total: number;
  limite_disponivel: number;
  saldo_devedor: number;
  proxima_fatura: {
    valor: number;
    vencimento: Date;
    dias_para_vencer: number;
  };
  cor_gradiente: string;
  tipo: 'credito' | 'debito';
  ativo: boolean;
}

export interface FaturaMensal {
  id: string;
  cartao_id: string;
  periodo: string;
  mes: number;
  ano: number;
  parcelas: Parcela[];
  total_original: number;
  total_juros: number;
  total_multa: number;
  total_final: number;
  status: 'aberta' | 'fechada' | 'paga' | 'vencida';
  data_vencimento: Date;
  data_fechamento?: Date;
  data_pagamento?: Date;
}

// Função para calcular status da parcela
export function calcularStatusParcela(parcela: Parcela): Parcela {
  const hoje = new Date();
  const dataVencimento = new Date(parcela.data_vencimento);
  
  if (parcela.status === 'paga') {
    return parcela;
  }
  
  const diffTime = hoje.getTime() - dataVencimento.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays > 0) {
    // Vencida
    const juros = parcela.valor_parcela * 0.02 * diffDays; // 2% ao dia
    const multa = parcela.valor_parcela * 0.02; // 2% de multa
    return {
      ...parcela,
      status: 'vencida',
      dias_em_atraso: diffDays,
      valor_com_juros: parcela.valor_parcela + juros,
      valor_multa: multa
    };
  } else if (diffDays === 0) {
    // Vence hoje
    return { ...parcela, status: 'pendente' };
  } else if (diffDays >= -1) {
    // Vence amanhã
    return { ...parcela, status: 'pendente' };
  } else {
    // Programada (futura)
    return { ...parcela, status: 'programada' };
  }
}

// Função para gerar fatura do mês
export function gerarFaturaMes(
  cartaoId: string, 
  mes: number, 
  ano: number, 
  todasParcelas: Parcela[]
): FaturaMensal {
  const faturaDoMes = todasParcelas.filter(p => {
    const dataVenc = new Date(p.data_vencimento);
    return dataVenc.getMonth() === mes && dataVenc.getFullYear() === ano;
  });
  
  const totalOriginal = faturaDoMes.reduce((acc, p) => acc + p.valor_parcela, 0);
  const totalJuros = faturaDoMes.reduce((acc, p) => acc + (p.valor_com_juros || p.valor_parcela) - p.valor_parcela, 0);
  const totalMulta = faturaDoMes.reduce((acc, p) => acc + (p.valor_multa || 0), 0);
  
  // Data de vencimento da fatura (dia 10 do mês seguinte)
  const dataVencimento = new Date(ano, mes + 1, 10);
  
  return {
    id: `${cartaoId}_${mes}_${ano}`,
    cartao_id: cartaoId,
    periodo: `${mes + 1}/${ano}`,
    mes,
    ano,
    parcelas: faturaDoMes,
    total_original: totalOriginal,
    total_juros: totalJuros,
    total_multa: totalMulta,
    total_final: totalOriginal + totalJuros + totalMulta,
    status: 'aberta',
    data_vencimento: dataVencimento
  };
}

// Função para calcular projeção de próximas faturas
export function calcularProjecaoFaturas(
  comprasParceladas: CompraParcelada[], 
  cartaoId: string,
  mesesAFrente: number = 3
): { mes: string; valor: number; parcelas: number }[] {
  const hoje = new Date();
  const projecoes = [];
  
  for (let i = 1; i <= mesesAFrente; i++) {
    const mesProjecao = new Date(hoje.getFullYear(), hoje.getMonth() + i, 1);
    const mes = mesProjecao.getMonth();
    const ano = mesProjecao.getFullYear();
    
    let valorTotal = 0;
    let numParcelas = 0;
    
    comprasParceladas
      .filter(compra => compra.cartao_id === cartaoId)
      .forEach(compra => {
        compra.parcelas.forEach(parcela => {
          const dataVenc = new Date(parcela.data_vencimento);
          if (dataVenc.getMonth() === mes && dataVenc.getFullYear() === ano) {
            valorTotal += parcela.valor_parcela;
            numParcelas++;
          }
        });
      });
    
    projecoes.push({
      mes: `${mesProjecao.toLocaleDateString('pt-BR', { month: 'short' })}/${ano}`,
      valor: valorTotal,
      parcelas: numParcelas
    });
  }
  
  return projecoes;
}

// Função para calcular limite disponível e percentual usado
export function calcularLimiteInfo(cartao: Cartao): {
  percentualUsado: number;
  corBarra: string;
  limiteDisponivel: number;
} {
  const percentualUsado = ((cartao.limite_total - cartao.limite_disponivel) / cartao.limite_total) * 100;
  
  let corBarra = 'bg-success';
  if (percentualUsado >= 85) {
    corBarra = 'bg-danger';
  } else if (percentualUsado >= 70) {
    corBarra = 'bg-warning';
  }
  
  return {
    percentualUsado,
    corBarra,
    limiteDisponivel: cartao.limite_disponivel
  };
}

// Função para calcular total de parcelas por status
export function calcularResumoCompra(compra: CompraParcelada): {
  totalPagas: number;
  valorPago: number;
  parcelasRestantes: number;
  valorRestante: number;
  statusGeral: string;
  temAtraso: boolean;
} {
  const parcelasPagas = compra.parcelas.filter(p => p.status === 'paga');
  const parcelasVencidas = compra.parcelas.filter(p => p.status === 'vencida');
  const parcelasRestantes = compra.parcelas.filter(p => p.status !== 'paga');
  
  const valorPago = parcelasPagas.reduce((acc, p) => acc + p.valor_parcela, 0);
  const valorRestante = parcelasRestantes.reduce((acc, p) => acc + p.valor_parcela, 0);
  
  let statusGeral = 'Em dia';
  if (parcelasVencidas.length > 0) {
    statusGeral = `${parcelasVencidas.length} em atraso`;
  }
  
  return {
    totalPagas: parcelasPagas.length,
    valorPago,
    parcelasRestantes: parcelasRestantes.length,
    valorRestante,
    statusGeral,
    temAtraso: parcelasVencidas.length > 0
  };
}

// Função para marcar parcela como paga
export function marcarParcelaComoPaga(
  parcela: Parcela, 
  dataPagamento: Date = new Date(),
  observacoes?: string
): Parcela {
  return {
    ...parcela,
    status: 'paga',
    paid_at: dataPagamento,
    dias_em_atraso: 0,
    valor_com_juros: undefined,
    valor_multa: undefined
  };
}

// Função para calcular dias até vencimento
export function calcularDiasParaVencer(data: Date): number {
  const hoje = new Date();
  const diffTime = data.getTime() - hoje.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Função para formatar status da parcela
export function getStatusParcelaIcon(status: string): string {
  switch (status) {
    case 'paga': return '✅';
    case 'vencida': return '🔴';
    case 'pendente': return '🟡';
    case 'programada': return '🔵';
    default: return '⚪';
  }
}

// Função para calcular valor total com juros e multa
export function calcularValorTotalParcela(parcela: Parcela): number {
  if (parcela.status === 'paga') {
    return parcela.valor_parcela;
  }
  
  const valorComJuros = parcela.valor_com_juros || parcela.valor_parcela;
  const multa = parcela.valor_multa || 0;
  return valorComJuros + multa;
}