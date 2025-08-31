import { z } from 'zod';

// Validações para valores monetários brasileiros
export const currencyValidation = z
  .string()
  .min(1, 'Valor é obrigatório')
  .refine((value) => {
    // Remove formatação brasileira (R$, pontos e vírgulas)
    const cleanValue = value.replace(/[R$\s]/g, '').replace(/\./g, '').replace(',', '.');
    const numValue = parseFloat(cleanValue);
    return !isNaN(numValue) && numValue > 0;
  }, 'Valor deve ser um número válido maior que zero')
  .transform((value) => {
    // Converter formato brasileiro para número
    const cleanValue = value.replace(/[R$\s]/g, '').replace(/\./g, '').replace(',', '.');
    return parseFloat(cleanValue).toString();
  });

// Validação para datas futuras
export const futureDateValidation = z
  .string()
  .min(1, 'Data é obrigatória')
  .refine((date) => {
    const selectedDate = new Date(date);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return selectedDate >= hoje;
  }, 'Data deve ser hoje ou no futuro');

// Validação para datas passadas
export const pastDateValidation = z
  .string()
  .min(1, 'Data é obrigatória')
  .refine((date) => {
    const selectedDate = new Date(date);
    const hoje = new Date();
    return selectedDate <= hoje;
  }, 'Data não pode ser no futuro');

// Validação para categorias obrigatórias
export const requiredCategoryValidation = z
  .string()
  .min(1, 'Categoria é obrigatória')
  .refine((category) => {
    const validCategories = [
      'Alimentação', 'Transporte', 'Moradia', 'Entretenimento', 
      'Saúde', 'Educação', 'Vestuário', 'Beleza', 'Tecnologia',
      'Investimentos', 'Outros'
    ];
    return validCategories.includes(category);
  }, 'Selecione uma categoria válida');

// Validação para métodos de pagamento
export const paymentMethodValidation = z
  .string()
  .min(1, 'Método de pagamento é obrigatório')
  .refine((method) => {
    const validMethods = [
      'dinheiro', 'debito', 'credito', 'pix', 'boleto', 
      'transferencia', 'carteira_digital'
    ];
    return validMethods.includes(method);
  }, 'Selecione um método de pagamento válido');

// Validação para CPF brasileiro
export const cpfValidation = z
  .string()
  .min(1, 'CPF é obrigatório')
  .transform((cpf) => cpf.replace(/\D/g, '')) // Remove caracteres não numéricos
  .refine((cpf) => cpf.length === 11, 'CPF deve ter 11 dígitos')
  .refine((cpf) => {
    // Validação básica de CPF
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false; // Não aceita números iguais
    
    // Validação dos dígitos verificadores
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf[i]) * (10 - i);
    }
    let remainder = sum % 11;
    let digit1 = remainder < 2 ? 0 : 11 - remainder;
    
    if (parseInt(cpf[9]) !== digit1) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf[i]) * (11 - i);
    }
    remainder = sum % 11;
    let digit2 = remainder < 2 ? 0 : 11 - remainder;
    
    return parseInt(cpf[10]) === digit2;
  }, 'CPF inválido');

// Validação para telefone brasileiro
export const phoneValidation = z
  .string()
  .min(1, 'Telefone é obrigatório')
  .transform((phone) => phone.replace(/\D/g, ''))
  .refine((phone) => phone.length >= 10 && phone.length <= 11, 'Telefone deve ter 10 ou 11 dígitos')
  .refine((phone) => {
    // Validar DDD
    const ddd = phone.substring(0, 2);
    const validDDDs = [
      '11', '12', '13', '14', '15', '16', '17', '18', '19', // SP
      '21', '22', '24', // RJ/ES
      '27', '28', // ES
      '31', '32', '33', '34', '35', '37', '38', // MG
      '41', '42', '43', '44', '45', '46', // PR
      '47', '48', '49', // SC
      '51', '53', '54', '55', // RS
      '61', // DF/GO
      '62', '64', // GO/TO
      '63', // TO
      '65', '66', // MT
      '67', // MS
      '68', // AC
      '69', // RO
      '71', '73', '74', '75', '77', // BA
      '79', // SE
      '81', '87', // PE
      '82', // AL
      '83', // PB
      '84', // RN
      '85', '88', // CE
      '86', '89', // PI
      '91', '93', '94', // PA
      '92', '97', // AM
      '95', // RR
      '96', // AP
      '98', '99' // MA
    ];
    return validDDDs.includes(ddd);
  }, 'DDD inválido');

// Validação para cartão de crédito
export const creditCardValidation = z.object({
  numero: z
    .string()
    .min(1, 'Número do cartão é obrigatório')
    .transform((num) => num.replace(/\s/g, ''))
    .refine((num) => /^\d{16}$/.test(num), 'Número do cartão deve ter 16 dígitos')
    .refine((num) => {
      // Algoritmo de Luhn para validação
      let sum = 0;
      let alternate = false;
      
      for (let i = num.length - 1; i >= 0; i--) {
        let digit = parseInt(num[i]);
        
        if (alternate) {
          digit *= 2;
          if (digit > 9) digit = digit % 10 + 1;
        }
        
        sum += digit;
        alternate = !alternate;
      }
      
      return sum % 10 === 0;
    }, 'Número do cartão inválido'),
  
  cvv: z
    .string()
    .min(3, 'CVV deve ter pelo menos 3 dígitos')
    .max(4, 'CVV deve ter no máximo 4 dígitos')
    .refine((cvv) => /^\d+$/.test(cvv), 'CVV deve conter apenas números'),
  
  validade: z
    .string()
    .min(1, 'Data de validade é obrigatória')
    .refine((validade) => /^(0[1-9]|1[0-2])\/\d{2}$/.test(validade), 'Formato deve ser MM/AA')
    .refine((validade) => {
      const [mes, ano] = validade.split('/');
      const dataValidade = new Date(2000 + parseInt(ano), parseInt(mes) - 1);
      return dataValidade > new Date();
    }, 'Cartão expirado'),
  
  nome: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(50, 'Nome muito longo')
    .refine((nome) => /^[A-Za-zÀ-ÿ\s]+$/.test(nome), 'Nome deve conter apenas letras e espaços')
});

// Validação para conta bancária
export const bankAccountValidation = z.object({
  banco: z
    .string()
    .min(1, 'Banco é obrigatório'),
  
  agencia: z
    .string()
    .min(1, 'Agência é obrigatória')
    .transform((ag) => ag.replace(/\D/g, ''))
    .refine((ag) => ag.length >= 4 && ag.length <= 5, 'Agência deve ter 4 ou 5 dígitos'),
  
  conta: z
    .string()
    .min(1, 'Conta é obrigatória')
    .transform((conta) => conta.replace(/\D/g, ''))
    .refine((conta) => conta.length >= 6 && conta.length <= 10, 'Conta deve ter entre 6 e 10 dígitos'),
  
  digito: z
    .string()
    .min(1, 'Dígito verificador é obrigatório')
    .max(2, 'Dígito deve ter no máximo 2 caracteres')
    .refine((digito) => /^[0-9X]$/.test(digito), 'Dígito inválido')
});

// Validação para metas financeiras
export const goalValidation = z.object({
  nome: z
    .string()
    .min(2, 'Nome da meta deve ter pelo menos 2 caracteres')
    .max(100, 'Nome muito longo'),
  
  valor_objetivo: currencyValidation,
  
  prazo: futureDateValidation,
  
  categoria: requiredCategoryValidation,
  
  valor_mensal: z
    .number()
    .positive('Valor mensal deve ser positivo')
    .optional(),
  
  estrategia: z
    .enum(['automatica', 'manual'], {
      required_error: 'Selecione uma estratégia'
    }),
  
  prioridade: z
    .enum(['baixa', 'media', 'alta'], {
      required_error: 'Selecione uma prioridade'
    })
});

// Validação para transações
export const transactionValidation = z.object({
  description: z
    .string()
    .min(2, 'Descrição deve ter pelo menos 2 caracteres')
    .max(200, 'Descrição muito longa'),
  
  amount: currencyValidation,
  
  category: requiredCategoryValidation,
  
  type: z
    .enum(['income', 'expense'], {
      required_error: 'Selecione o tipo da transação'
    }),
  
  date: pastDateValidation,
  
  account: z
    .string()
    .optional(),
  
  tags: z
    .array(z.string())
    .optional(),
  
  recurring: z
    .boolean()
    .optional(),
  
  payment_method: paymentMethodValidation.optional()
});

// Validação para contas a pagar
export const billValidation = z.object({
  nome: z
    .string()
    .min(2, 'Nome da conta deve ter pelo menos 2 caracteres')
    .max(100, 'Nome muito longo'),
  
  valor: z
    .number()
    .positive('Valor deve ser positivo'),
  
  categoria: requiredCategoryValidation,
  
  vencimento: futureDateValidation,
  
  recorrente: z
    .boolean(),
  
  frequencia: z
    .enum(['mensal', 'bimestral', 'trimestral', 'anual'])
    .optional(),
  
  metodo_pagamento: z
    .enum(['debito_automatico', 'cartao_credito', 'boleto', 'pix'])
    .optional(),
  
  lembretes: z.object({
    antecedencia: z
      .number()
      .min(1, 'Antecedência mínima: 1 dia')
      .max(30, 'Antecedência máxima: 30 dias'),
    ativo: z.boolean()
  }).optional()
});

// Funções utilitárias para formatação
export const formatCurrency = (value: string): string => {
  // Remove caracteres não numéricos exceto vírgula
  const cleanValue = value.replace(/[^\d,]/g, '');
  
  // Converte para número
  const numValue = parseFloat(cleanValue.replace(',', '.'));
  
  if (isNaN(numValue)) return '';
  
  // Formata como moeda brasileira
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(numValue);
};

export const formatCreditCard = (value: string): string => {
  // Remove espaços e mantém apenas números
  const cleanValue = value.replace(/\D/g, '');
  
  // Adiciona espaços a cada 4 dígitos
  return cleanValue.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
};

export const formatPhone = (value: string): string => {
  // Remove caracteres não numéricos
  const cleanValue = value.replace(/\D/g, '');
  
  // Aplica máscara baseada no tamanho
  if (cleanValue.length <= 10) {
    // Telefone fixo: (11) 1234-5678
    return cleanValue.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim();
  } else {
    // Celular: (11) 91234-5678
    return cleanValue.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').trim();
  }
};

export const formatCPF = (value: string): string => {
  // Remove caracteres não numéricos
  const cleanValue = value.replace(/\D/g, '');
  
  // Aplica máscara: 123.456.789-01
  return cleanValue.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2})/, '$1.$2.$3-$4').trim();
};

export const formatCreditCardExpiry = (value: string): string => {
  // Remove caracteres não numéricos
  const cleanValue = value.replace(/\D/g, '');
  
  // Aplica máscara: MM/AA
  return cleanValue.replace(/(\d{2})(\d{0,2})/, '$1/$2').trim();
};

// Validações condicionais avançadas
export const conditionalValidation = {
  // Validar parcelas apenas se valor for alto
  installmentValidation: (valorTotal: number) => z.object({
    numero_parcelas: z
      .number()
      .min(1, 'Mínimo 1 parcela')
      .max(valorTotal > 1000 ? 24 : 12, `Máximo ${valorTotal > 1000 ? 24 : 12} parcelas para este valor`),
    
    entrada: z
      .number()
      .min(0)
      .max(valorTotal * 0.5, 'Entrada não pode ser maior que 50% do valor')
      .optional()
  }),

  // Validar limite baseado no score
  limitValidation: (scoreCredito: number) => z.object({
    limite_solicitado: z
      .number()
      .positive('Limite deve ser positivo')
      .max(
        scoreCredito > 800 ? 50000 : 
        scoreCredito > 600 ? 20000 : 
        scoreCredito > 400 ? 10000 : 5000,
        `Limite máximo para seu score: R$ ${
          scoreCredito > 800 ? '50.000' : 
          scoreCredito > 600 ? '20.000' : 
          scoreCredito > 400 ? '10.000' : '5.000'
        }`
      )
  }),

  // Validar investimento baseado na renda
  investmentValidation: (rendaMensal: number) => z.object({
    valor_investimento: z
      .number()
      .positive('Valor deve ser positivo')
      .max(rendaMensal * 0.3, 'Não recomendamos investir mais que 30% da renda mensal'),
    
    prazo: z
      .enum(['curto', 'medio', 'longo'], {
        required_error: 'Selecione o prazo do investimento'
      }),
    
    perfil_risco: z
      .enum(['conservador', 'moderado', 'arrojado'], {
        required_error: 'Selecione seu perfil de risco'
      })
  })
};

// Schemas compostos para formulários complexos
export const transactionFormSchema = transactionValidation.extend({
  // Campos extras para o formulário
  save_as_template: z.boolean().optional(),
  notify_on_similar: z.boolean().optional(),
  apply_budget_rules: z.boolean().optional()
});

export const billFormSchema = billValidation.extend({
  // Configurações de automação
  auto_pay: z.boolean().optional(),
  send_reminders: z.boolean().optional(),
  alert_on_increase: z.boolean().optional()
});

export const cardFormSchema = z.object({
  // Dados básicos do cartão
  nome: z
    .string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(50, 'Nome muito longo'),
  
  banco: z
    .string()
    .min(1, 'Banco é obrigatório'),
  
  limite_total: z
    .number()
    .positive('Limite deve ser positivo')
    .max(100000, 'Limite máximo: R$ 100.000'),
  
  dia_fechamento: z
    .number()
    .min(1, 'Dia deve ser entre 1 e 31')
    .max(31, 'Dia deve ser entre 1 e 31'),
  
  dia_vencimento: z
    .number()
    .min(1, 'Dia deve ser entre 1 e 31')
    .max(31, 'Dia deve ser entre 1 e 31'),
  
  tipo: z
    .enum(['credito', 'debito'], {
      required_error: 'Selecione o tipo do cartão'
    }),

  // Configurações de segurança
  limite_bloqueio: z
    .number()
    .min(50, 'Mínimo 50%')
    .max(100, 'Máximo 100%'),
  
  alerta_limite: z
    .number()
    .min(50, 'Mínimo 50%')
    .max(95, 'Máximo 95%'),

  // Validações cruzadas
}).refine((data) => {
  return data.dia_vencimento !== data.dia_fechamento;
}, {
  message: 'Dia de vencimento deve ser diferente do fechamento',
  path: ['dia_vencimento']
}).refine((data) => {
  return data.alerta_limite < data.limite_bloqueio;
}, {
  message: 'Alerta deve ser menor que limite de bloqueio',
  path: ['alerta_limite']
});

// Validações contextuais
export const contextualValidations = {
  // Validar se valor não excede limite disponível do cartão
  validateCardLimit: (cardId: string, valor: number, availableLimit: number) => {
    return valor <= availableLimit ? 
      true : 
      `Valor excede limite disponível (R$ ${availableLimit.toFixed(2)})`;
  },

  // Validar se meta é realista baseada na renda
  validateGoalRealistic: (valorMeta: number, rendaMensal: number, prazoMeses: number) => {
    const valorMensalNecessario = valorMeta / prazoMeses;
    const percentualRenda = (valorMensalNecessario / rendaMensal) * 100;
    
    if (percentualRenda > 30) {
      return `Meta muito ambiciosa: requer ${percentualRenda.toFixed(1)}% da renda mensal`;
    }
    return true;
  },

  // Validar se orçamento não conflita com gastos históricos
  validateBudgetRealistic: (categoria: string, valorOrcamento: number, gastoMedioHistorico: number) => {
    if (valorOrcamento < gastoMedioHistorico * 0.5) {
      return `Orçamento muito baixo: média histórica é R$ ${gastoMedioHistorico.toFixed(2)}`;
    }
    return true;
  },

  // Validar duplicação de transações
  validateDuplicateTransaction: (transactions: any[], newTransaction: any) => {
    const possibleDuplicate = transactions.find(t => 
      t.description.toLowerCase() === newTransaction.description.toLowerCase() &&
      t.amount === newTransaction.amount &&
      new Date(t.date).toDateString() === new Date(newTransaction.date).toDateString()
    );
    
    return possibleDuplicate ? 
      'Transação similar já existe para esta data' : 
      true;
  }
};

// Tipos para exports
export type TransactionFormData = z.infer<typeof transactionFormSchema>;
export type BillFormData = z.infer<typeof billFormSchema>;
export type CardFormData = z.infer<typeof cardFormSchema>;
export type GoalFormData = z.infer<typeof goalValidation>;
export type CreditCardData = z.infer<typeof creditCardValidation>;