export interface BillStatusResult {
  status: 'pendente' | 'vencido' | 'programado' | 'pago' | 'em_dia';
  diasEmAtraso: number;
  juros: number;
  multa: number;
  valorCorrigido: number;
  urgencia: 'critica' | 'alta' | 'media' | 'baixa';
}

export interface BillStatusInput {
  dataVencimento: string | Date;
  pago: boolean;
  valor: number;
  dataPagamento?: string | Date | null;
  dataAtual?: Date;
}

export function calcularStatus({
  dataVencimento,
  pago,
  valor,
  dataPagamento = null,
  dataAtual = new Date()
}: BillStatusInput): BillStatusResult {
  const hoje = new Date(dataAtual);
  const venc = new Date(dataVencimento);
  
  // Normalizar para comparação apenas por data (sem hora)
  hoje.setHours(0, 0, 0, 0);
  venc.setHours(0, 0, 0, 0);

  let status: BillStatusResult['status'] = 'pendente';
  let diasEmAtraso = 0;
  let juros = 0;
  let multa = 0;
  let urgencia: BillStatusResult['urgencia'] = 'baixa';

  if (pago) {
    if (dataPagamento) {
      const dataPgto = new Date(dataPagamento);
      dataPgto.setHours(0, 0, 0, 0);
      status = dataPgto <= venc ? 'em_dia' : 'pago';
    } else {
      status = 'pago';
    }
  } else if (venc < hoje) {
    // Conta vencida
    status = 'vencido';
    diasEmAtraso = Math.floor((hoje.getTime() - venc.getTime()) / (1000 * 60 * 60 * 24));
    
    // Cálculo de juros: 0.033% ao dia (1% ao mês)
    juros = +(valor * 0.00033 * diasEmAtraso).toFixed(2);
    
    // Multa: 2% sobre o valor original
    multa = +(valor * 0.02).toFixed(2);
    
    // Definir urgência baseada nos dias em atraso
    if (diasEmAtraso >= 30) urgencia = 'critica';
    else if (diasEmAtraso >= 15) urgencia = 'alta';
    else if (diasEmAtraso >= 7) urgencia = 'media';
    else urgencia = 'baixa';
    
  } else if (venc.getTime() === hoje.getTime()) {
    // Vence hoje
    status = 'pendente';
    urgencia = 'critica';
  } else {
    // Conta futura
    status = 'programado';
    const diasParaVencer = Math.floor((venc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    
    // Definir urgência baseada na proximidade do vencimento
    if (diasParaVencer <= 1) urgencia = 'critica';
    else if (diasParaVencer <= 3) urgencia = 'alta';
    else if (diasParaVencer <= 7) urgencia = 'media';
    else urgencia = 'baixa';
  }

  const valorCorrigido = valor + juros + multa;

  return {
    status,
    diasEmAtraso,
    juros,
    multa,
    valorCorrigido,
    urgencia
  };
}

export function getStatusColor(status: BillStatusResult['status']): string {
  switch (status) {
    case 'vencido': return 'text-danger border-danger bg-danger/5';
    case 'pendente': return 'text-warning border-warning bg-warning/5';
    case 'programado': return 'text-info border-info bg-info/5';
    case 'pago':
    case 'em_dia': return 'text-success border-success bg-success/5';
    default: return 'text-muted-foreground border-border bg-muted/5';
  }
}

export function getStatusLabel(status: BillStatusResult['status']): string {
  switch (status) {
    case 'vencido': return 'Vencida';
    case 'pendente': return 'Vence hoje';
    case 'programado': return 'Programada';
    case 'pago': return 'Pago após vencimento';
    case 'em_dia': return 'Pago em dia';
    default: return 'Status desconhecido';
  }
}

export function getUrgencyColor(urgencia: BillStatusResult['urgencia']): string {
  switch (urgencia) {
    case 'critica': return 'bg-danger text-white animate-pulse';
    case 'alta': return 'bg-warning text-black';
    case 'media': return 'bg-yellow-500 text-black';
    case 'baixa': return 'bg-muted text-muted-foreground';
    default: return 'bg-muted text-muted-foreground';
  }
}

export function formatDaysMessage(diasEmAtraso: number, status: BillStatusResult['status']): string {
  if (status === 'vencido' && diasEmAtraso > 0) {
    return `+${diasEmAtraso} dia${diasEmAtraso === 1 ? '' : 's'} em atraso`;
  }
  if (status === 'pendente') {
    return 'Últimas horas para pagar';
  }
  return '';
}

export function calcularResumoGeral(bills: any[]): {
  totalAtrasado: number;
  totalFuturo: number;
  saldoAtual: number;
  resultado: number;
  contasAtrasadas: number;
  contasPendentes: number;
  contasFuturas: number;
} {
  let totalAtrasado = 0;
  let totalFuturo = 0;
  let contasAtrasadas = 0;
  let contasPendentes = 0;
  let contasFuturas = 0;

  bills.forEach(bill => {
    const statusInfo = calcularStatus({
      dataVencimento: bill.dueDate,
      pago: bill.paid || false,
      valor: parseFloat(bill.amount),
      dataPagamento: bill.paidDate
    });

    if (statusInfo.status === 'vencido') {
      totalAtrasado += statusInfo.valorCorrigido;
      contasAtrasadas++;
    } else if (statusInfo.status === 'pendente') {
      totalFuturo += statusInfo.valorCorrigido;
      contasPendentes++;
    } else if (statusInfo.status === 'programado') {
      totalFuturo += statusInfo.valorCorrigido;
      contasFuturas++;
    }
  });

  const saldoAtual = 2847.30; // Poderia vir de uma fonte dinâmica
  const resultado = saldoAtual - totalAtrasado - totalFuturo;

  return {
    totalAtrasado,
    totalFuturo,
    saldoAtual,
    resultado,
    contasAtrasadas,
    contasPendentes,
    contasFuturas
  };
}