import { 
  Transaction, 
  Account, 
  CreditCard, 
  Bill, 
  FinancialGoal, 
  RecurringExpense 
} from "@shared/schema";
import { CompraParcelada, Cartao, Parcela } from "@/utils/installment-calculations";

export const mockTransactions: Transaction[] = [
  // November 2024 - Recent transactions
  {
    id: "1",
    description: "Supermercado Extra",
    amount: "-127.50",
    category: "Alimentação",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-11-12T14:30:00"),
    createdAt: new Date("2024-11-12T14:30:00"),
  },
  {
    id: "2",
    description: "Starbucks",
    amount: "-18.90",
    category: "Alimentação",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-11-12T09:15:00"),
    createdAt: new Date("2024-11-12T09:15:00"),
  },
  {
    id: "3",
    description: "Salário - Empresa XYZ",
    amount: "4500.00",
    category: "Salário",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-11-11T09:00:00"),
    createdAt: new Date("2024-11-11T09:00:00"),
  },
  {
    id: "4",
    description: "Posto Ipiranga",
    amount: "-89.90",
    category: "Transporte",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-11-11T18:45:00"),
    createdAt: new Date("2024-11-11T18:45:00"),
  },
  {
    id: "5",
    description: "Amazon Brasil",
    amount: "-89.90",
    category: "Compras",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-11-12T20:15:00"),
    createdAt: new Date("2024-11-12T20:15:00"),
  },
  {
    id: "6",
    description: "iFood",
    amount: "-45.90",
    category: "Alimentação",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-11-11T19:30:00"),
    createdAt: new Date("2024-11-11T19:30:00"),
  },
  {
    id: "7",
    description: "Transferência PIX Recebida",
    amount: "150.00",
    category: "Transferência",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-11-10T16:20:00"),
    createdAt: new Date("2024-11-10T16:20:00"),
  },
  {
    id: "8",
    description: "Farmácia São Paulo",
    amount: "-67.80",
    category: "Saúde",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-11-10T11:45:00"),
    createdAt: new Date("2024-11-10T11:45:00"),
  },
  {
    id: "9",
    description: "Uber",
    amount: "-23.50",
    category: "Transporte",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-11-09T22:15:00"),
    createdAt: new Date("2024-11-09T22:15:00"),
  },
  {
    id: "10",
    description: "Rendimento Poupança",
    amount: "12.50",
    category: "Investimento",
    type: "income",
    account: "Poupança Itaú",
    date: new Date("2024-11-09T06:00:00"),
    createdAt: new Date("2024-11-09T06:00:00"),
  },
  // October 2024
  {
    id: "11",
    description: "Salário - Empresa XYZ",
    amount: "4500.00",
    category: "Salário",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-10T09:00:00"),
    createdAt: new Date("2024-10-10T09:00:00"),
  },
  {
    id: "12",
    description: "Aluguel Apartamento",
    amount: "-1800.00",
    category: "Moradia",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-05T10:00:00"),
    createdAt: new Date("2024-10-05T10:00:00"),
  },
  {
    id: "13",
    description: "Conta de Luz - Enel",
    amount: "-189.50",
    category: "Utilities",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-15T14:00:00"),
    createdAt: new Date("2024-10-15T14:00:00"),
  },
  {
    id: "14",
    description: "Internet Vivo Fibra",
    amount: "-129.90",
    category: "Utilities",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-20T16:00:00"),
    createdAt: new Date("2024-10-20T16:00:00"),
  },
  {
    id: "15",
    description: "Academia Smart Fit",
    amount: "-79.90",
    category: "Saúde",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-03T08:00:00"),
    createdAt: new Date("2024-10-03T08:00:00"),
  },
  // More transactions for the last 3 months...
  {
    id: "16",
    description: "Freelance - Cliente ABC",
    amount: "800.00",
    category: "Freelance",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-25T15:30:00"),
    createdAt: new Date("2024-10-25T15:30:00"),
  },
  {
    id: "17",
    description: "Shopping Center Norte",
    amount: "-245.00",
    category: "Compras",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-22T14:20:00"),
    createdAt: new Date("2024-10-22T14:20:00"),
  },
  {
    id: "18",
    description: "Cinemark",
    amount: "-48.00",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-20T19:30:00"),
    createdAt: new Date("2024-10-20T19:30:00"),
  },
  {
    id: "19",
    description: "Restaurante Outback",
    amount: "-156.80",
    category: "Alimentação",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-18T20:45:00"),
    createdAt: new Date("2024-10-18T20:45:00"),
  },
  {
    id: "20",
    description: "Posto Shell",
    amount: "-95.40",
    category: "Transporte",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-16T07:30:00"),
    createdAt: new Date("2024-10-16T07:30:00"),
  },
  // September 2024
  {
    id: "21",
    description: "Salário - Empresa XYZ",
    amount: "4500.00",
    category: "Salário",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-09-10T09:00:00"),
    createdAt: new Date("2024-09-10T09:00:00"),
  },
  {
    id: "22",
    description: "Dentista - Dr. Silva",
    amount: "-280.00",
    category: "Saúde",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-09-28T14:00:00"),
    createdAt: new Date("2024-09-28T14:00:00"),
  },
  {
    id: "23",
    description: "Mercado Livre",
    amount: "-199.90",
    category: "Compras",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-09-25T16:30:00"),
    createdAt: new Date("2024-09-25T16:30:00"),
  },
  {
    id: "24",
    description: "Supermercado Pão de Açúcar",
    amount: "-298.50",
    category: "Alimentação",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-09-22T10:15:00"),
    createdAt: new Date("2024-09-22T10:15:00"),
  },
  {
    id: "25",
    description: "Netflix",
    amount: "-45.90",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-09-15T12:00:00"),
    createdAt: new Date("2024-09-15T12:00:00"),
  },
  // Additional transactions to reach 50+
  {
    id: "26",
    description: "Spotify",
    amount: "-21.90",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-09-20T12:00:00"),
    createdAt: new Date("2024-09-20T12:00:00"),
  },
  {
    id: "27",
    description: "Amazon Prime",
    amount: "-14.90",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-09-18T10:00:00"),
    createdAt: new Date("2024-09-18T10:00:00"),
  },
  {
    id: "28",
    description: "Padaria do João",
    amount: "-15.80",
    category: "Alimentação",
    type: "expense",
    account: "Dinheiro",
    date: new Date("2024-09-17T07:30:00"),
    createdAt: new Date("2024-09-17T07:30:00"),
  },
  {
    id: "29",
    description: "Correios - Sedex",
    amount: "-28.50",
    category: "Serviços",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-09-14T15:20:00"),
    createdAt: new Date("2024-09-14T15:20:00"),
  },
  {
    id: "30",
    description: "Livraria Cultura",
    amount: "-89.90",
    category: "Educação",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-09-12T11:45:00"),
    createdAt: new Date("2024-09-12T11:45:00"),
  },
  {
    id: "31",
    description: "Investimento CDB",
    amount: "-1000.00",
    category: "Investimento",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-09-11T14:00:00"),
    createdAt: new Date("2024-09-11T14:00:00"),
  },
  {
    id: "32",
    description: "Resgate CDB",
    amount: "1050.00",
    category: "Investimento",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-09-08T10:00:00"),
    createdAt: new Date("2024-09-08T10:00:00"),
  },
  {
    id: "33",
    description: "Barbeiro",
    amount: "-35.00",
    category: "Cuidados Pessoais",
    type: "expense",
    account: "Dinheiro",
    date: new Date("2024-09-07T16:30:00"),
    createdAt: new Date("2024-09-07T16:30:00"),
  },
  {
    id: "34",
    description: "Farmácia Droga Raia",
    amount: "-45.60",
    category: "Saúde",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-09-05T19:15:00"),
    createdAt: new Date("2024-09-05T19:15:00"),
  },
  {
    id: "35",
    description: "Shopping Villa Lobos",
    amount: "-320.00",
    category: "Compras",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-09-03T15:00:00"),
    createdAt: new Date("2024-09-03T15:00:00"),
  },
  // Additional transactions for variety
  {
    id: "36",
    description: "Curso Udemy",
    amount: "-89.90",
    category: "Educação",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-11-01T20:00:00"),
    createdAt: new Date("2024-11-01T20:00:00"),
  },
  {
    id: "37",
    description: "Seguro Veicular",
    amount: "-156.90",
    category: "Seguros",
    type: "expense",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-30T09:00:00"),
    createdAt: new Date("2024-10-30T09:00:00"),
  },
  {
    id: "38",
    description: "Posto BR",
    amount: "-78.90",
    category: "Transporte",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-28T18:20:00"),
    createdAt: new Date("2024-10-28T18:20:00"),
  },
  {
    id: "39",
    description: "McDonald's",
    amount: "-32.90",
    category: "Alimentação",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-26T12:30:00"),
    createdAt: new Date("2024-10-26T12:30:00"),
  },
  {
    id: "40",
    description: "Casas Bahia",
    amount: "-450.00",
    category: "Casa",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-24T14:45:00"),
    createdAt: new Date("2024-10-24T14:45:00"),
  },
  {
    id: "41",
    description: "Veterinário",
    amount: "-120.00",
    category: "Pet",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-21T10:30:00"),
    createdAt: new Date("2024-10-21T10:30:00"),
  },
  {
    id: "42",
    description: "Consulta Médica",
    amount: "-200.00",
    category: "Saúde",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-19T15:00:00"),
    createdAt: new Date("2024-10-19T15:00:00"),
  },
  {
    id: "43",
    description: "Farmácia Popular",
    amount: "-89.50",
    category: "Saúde",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-17T11:20:00"),
    createdAt: new Date("2024-10-17T11:20:00"),
  },
  {
    id: "44",
    description: "Padaria Central",
    amount: "-25.80",
    category: "Alimentação",
    type: "expense",
    account: "Dinheiro",
    date: new Date("2024-10-15T07:00:00"),
    createdAt: new Date("2024-10-15T07:00:00"),
  },
  {
    id: "45",
    description: "Steam Store",
    amount: "-79.99",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-13T21:30:00"),
    createdAt: new Date("2024-10-13T21:30:00"),
  },
  {
    id: "46",
    description: "Lavanderia Express",
    amount: "-35.00",
    category: "Serviços",
    type: "expense",
    account: "Cartão Itaú",
    date: new Date("2024-10-11T16:00:00"),
    createdAt: new Date("2024-10-11T16:00:00"),
  },
  {
    id: "47",
    description: "Magazine Luiza",
    amount: "-189.90",
    category: "Compras",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-09T13:20:00"),
    createdAt: new Date("2024-10-09T13:20:00"),
  },
  {
    id: "48",
    description: "Dividendos Banco do Brasil",
    amount: "25.80",
    category: "Investimento",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-07T06:00:00"),
    createdAt: new Date("2024-10-07T06:00:00"),
  },
  {
    id: "49",
    description: "Reembolso Seguro Saúde",
    amount: "180.00",
    category: "Reembolso",
    type: "income",
    account: "Conta Corrente Itaú",
    date: new Date("2024-10-05T14:00:00"),
    createdAt: new Date("2024-10-05T14:00:00"),
  },
  {
    id: "50",
    description: "Google Play Store",
    amount: "-19.90",
    category: "Entretenimento",
    type: "expense",
    account: "Cartão Nubank",
    date: new Date("2024-10-03T19:45:00"),
    createdAt: new Date("2024-10-03T19:45:00"),
  },
];

export const mockAccounts: Account[] = [
  {
    id: "1",
    name: "Conta Corrente Itaú",
    type: "checking",
    balance: "8347.32",
    accountNumber: "12345-6",
    bank: "Itaú",
    isActive: true,
  },
  {
    id: "2",
    name: "Poupança Itaú",
    type: "savings",
    balance: "4500.00",
    accountNumber: "98765-4",
    bank: "Itaú",
    isActive: true,
  },
  {
    id: "3",
    name: "Conta Investimento XP",
    type: "investment",
    balance: "15420.85",
    accountNumber: "55443-1",
    bank: "XP Investimentos",
    isActive: true,
  },
];

export const mockCreditCards: CreditCard[] = [
  {
    id: "1",
    name: "Nubank Mastercard Gold",
    bank: "Nubank",
    lastFourDigits: "1234",
    creditLimit: "4000.00",
    availableLimit: "2150.00",
    dueDay: 15,
    isActive: true,
  },
  {
    id: "2",
    name: "Itaú Visa Platinum",
    bank: "Itaú",
    lastFourDigits: "5678",
    creditLimit: "6000.00",
    availableLimit: "4800.00",
    dueDay: 25,
    isActive: true,
  },
  {
    id: "3",
    name: "Santander Mastercard Black",
    bank: "Santander",
    lastFourDigits: "9012",
    creditLimit: "10000.00",
    availableLimit: "8500.00",
    dueDay: 10,
    isActive: true,
  },
];

export const mockBills: Bill[] = [
  // Contas vencidas (para testar cálculo de juros)
  {
    id: "1",
    name: "Conta de Luz - Enel",
    amount: "189.50",
    dueDate: new Date("2024-11-05"), // 7 dias atrás
    category: "Utilities",
    status: "overdue",
    isRecurring: true,
  },
  {
    id: "2",
    name: "Cartão de Crédito Nubank",
    amount: "347.50",
    dueDate: new Date("2024-11-01"), // 11 dias atrás
    category: "Cartão",
    status: "overdue",
    isRecurring: true,
  },
  {
    id: "3",
    name: "Financiamento Carro - Santander",
    amount: "589.60",
    dueDate: new Date("2024-10-28"), // 15 dias atrás
    category: "Financiamento",
    status: "overdue",
    isRecurring: true,
  },
  
  // Contas que vencem hoje
  {
    id: "4",
    name: "Internet - Vivo Fibra",
    amount: "89.90",
    dueDate: new Date(), // Hoje
    category: "Utilities", 
    status: "pending",
    isRecurring: true,
  },
  
  // Contas programadas (futuras)
  {
    id: "5",
    name: "Plano de Saúde - Unimed",
    amount: "380.00",
    dueDate: new Date("2024-11-20"), // 8 dias
    category: "Saúde",
    status: "pending",
    isRecurring: true,
  },
  {
    id: "6",
    name: "Aluguel - Apartamento",
    amount: "1800.00",
    dueDate: new Date("2024-11-25"), // 13 dias
    category: "Moradia",
    status: "pending",
    isRecurring: true,
  },
  {
    id: "7",
    name: "Conta de Água - Sabesp",
    amount: "67.90",
    dueDate: new Date("2024-11-22"), // 10 dias
    category: "Utilities",
    status: "pending",
    isRecurring: true,
  },
  {
    id: "8",
    name: "Seguro do Carro - Porto Seguro",
    amount: "245.80",
    dueDate: new Date("2024-12-05"), // 23 dias
    category: "Seguros",
    status: "pending",
    isRecurring: true,
  },
  
  // Contas pagas
  {
    id: "9",
    name: "Conta de Gás - Ultragaz",
    amount: "89.90",
    dueDate: new Date("2024-11-10"),
    category: "Utilities",
    status: "paid",
    isRecurring: true,
    // Poderia ter paidDate: new Date("2024-11-08") para indicar pagamento antecipado
  },
  {
    id: "10",
    name: "Netflix",
    amount: "45.90",
    dueDate: new Date("2024-11-08"),
    category: "Assinaturas",
    status: "paid",
    isRecurring: true,
  },
  {
    id: "11",
    name: "Spotify Premium",
    amount: "21.90",
    dueDate: new Date("2024-11-15"),
    category: "Assinaturas",
    status: "paid",
    isRecurring: true,
  },
  
  // Mais contas futuras para timeline
  {
    id: "12",
    name: "Condomínio",
    amount: "450.00",
    dueDate: new Date("2024-12-01"),
    category: "Moradia",
    status: "pending",
    isRecurring: true,
  },
  {
    id: "13",
    name: "IPVA 2025",
    amount: "890.45",
    dueDate: new Date("2024-12-10"),
    category: "Impostos",
    status: "pending",
    isRecurring: false,
  },
  {
    id: "14",
    name: "Academia - Smart Fit",
    amount: "89.90",
    dueDate: new Date("2024-12-15"),
    category: "Saúde",
    status: "pending",
    isRecurring: true,
  },
  {
    id: "15",
    name: "Dentista - Consulta",
    amount: "180.00",
    dueDate: new Date("2024-11-30"),
    category: "Saúde",
    status: "pending",
    isRecurring: false,
  }
];

export const mockFinancialGoals: FinancialGoal[] = [
  {
    id: "1",
    name: "Viagem para Europa",
    targetAmount: "10000.00",
    currentAmount: "7500.00",
    deadline: new Date("2025-12-31"),
    category: "Viagem",
    isActive: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    name: "Reserva de Emergência",
    targetAmount: "34000.00",
    currentAmount: "15300.00",
    deadline: new Date("2025-06-30"),
    category: "Emergência",
    isActive: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "3",
    name: "Entrada do Apartamento",
    targetAmount: "80000.00",
    currentAmount: "25000.00",
    deadline: new Date("2026-12-31"),
    category: "Imóvel",
    isActive: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "4",
    name: "Carro Novo",
    targetAmount: "35000.00",
    currentAmount: "8500.00",
    deadline: new Date("2025-08-31"),
    category: "Veículo",
    isActive: true,
    createdAt: new Date("2024-02-01"),
  },
  {
    id: "5",
    name: "Curso de MBA",
    targetAmount: "15000.00",
    currentAmount: "3200.00",
    deadline: new Date("2025-03-31"),
    category: "Educação",
    isActive: true,
    createdAt: new Date("2024-03-01"),
  },
];

export const mockRecurringExpenses: RecurringExpense[] = [
  {
    id: "1",
    name: "Netflix",
    amount: "45.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-15"),
    isActive: true,
  },
  {
    id: "2",
    name: "Spotify",
    amount: "21.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-20"),
    isActive: true,
  },
  {
    id: "3",
    name: "Amazon Prime",
    amount: "14.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-18"),
    isActive: true,
  },
  {
    id: "4",
    name: "Academia Smart Fit",
    amount: "79.90",
    frequency: "monthly",
    category: "Saúde",
    nextDueDate: new Date("2024-11-03"),
    isActive: true,
  },
  {
    id: "5",
    name: "iCloud Storage",
    amount: "12.90",
    frequency: "monthly",
    category: "Tecnologia",
    nextDueDate: new Date("2024-11-25"),
    isActive: true,
  },
  {
    id: "6",
    name: "Google One",
    amount: "6.90",
    frequency: "monthly",
    category: "Tecnologia",
    nextDueDate: new Date("2024-11-10"),
    isActive: true,
  },
  {
    id: "7",
    name: "Disney+",
    amount: "33.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-22"),
    isActive: true,
  },
  {
    id: "8",
    name: "Seguro Celular",
    amount: "19.90",
    frequency: "monthly",
    category: "Seguros",
    nextDueDate: new Date("2024-11-28"),
    isActive: true,
  },
  {
    id: "9",
    name: "Spotify Premium Familiar",
    amount: "34.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-16"),
    isActive: true,
  },
  {
    id: "10",
    name: "YouTube Premium",
    amount: "20.90",
    frequency: "monthly",
    category: "Entretenimento",
    nextDueDate: new Date("2024-11-12"),
    isActive: true,
  },
  {
    id: "11",
    name: "Microsoft 365",
    amount: "29.90",
    frequency: "monthly",
    category: "Tecnologia",
    nextDueDate: new Date("2024-11-08"),
    isActive: true,
  },
  {
    id: "12",
    name: "Adobe Creative Cloud",
    amount: "89.90",
    frequency: "monthly",
    category: "Trabalho",
    nextDueDate: new Date("2024-11-14"),
    isActive: true,
  },
];

// Chart data
export const monthlyChartData = [
  { month: "Jun", receitas: 8500, gastos: 5200 },
  { month: "Jul", receitas: 8500, gastos: 5800 },
  { month: "Ago", receitas: 8500, gastos: 5400 },
  { month: "Set", receitas: 8500, gastos: 5900 },
  { month: "Out", receitas: 8500, gastos: 5650 },
  { month: "Nov", receitas: 8500, gastos: 5653 },
];

export const expenseByCategory = [
  { name: "Alimentação", value: 35, amount: 1978.55, color: "#ff6b6b" },
  { name: "Transporte", value: 20, amount: 1130.60, color: "#4a9eff" },
  { name: "Moradia", value: 25, amount: 1413.25, color: "#ffeb3b" },
  { name: "Saúde", value: 8, amount: 452.24, color: "#00ff88" },
  { name: "Entretenimento", value: 7, amount: 395.71, color: "#ff9500" },
  { name: "Outros", value: 5, amount: 282.65, color: "#8b5cf6" },
];

export const projectionData = [
  { month: "Nov 24", value: 12847 },
  { month: "Dez 24", value: 15694 },
  { month: "Jan 25", value: 18541 },
  { month: "Fev 25", value: 21388 },
  { month: "Mar 25", value: 24235 },
  { month: "Abr 25", value: 27082 },
  { month: "Mai 25", value: 29929 },
  { month: "Jun 25", value: 32776 },
  { month: "Jul 25", value: 35623 },
  { month: "Ago 25", value: 38470 },
  { month: "Set 25", value: 41317 },
  { month: "Out 25", value: 44164 },
  { month: "Nov 25", value: 47011 },
];

// Sistema Avançado de Cartões e Parcelamento

export const mockCartoes: Cartao[] = [
  {
    id: 'nubank_1',
    nome: 'Nubank Mastercard',
    banco: 'Nubank',
    ultimos_digitos: '8374',
    limite_total: 5000.00,
    limite_disponivel: 2152.70,
    saldo_devedor: 2847.30,
    proxima_fatura: {
      valor: 847.30,
      vencimento: new Date('2024-11-20'),
      dias_para_vencer: 8
    },
    cor_gradiente: 'from-purple-600 to-purple-800',
    tipo: 'credito',
    ativo: true
  },
  {
    id: 'itau_visa_1',
    nome: 'Itaú Visa Platinum',
    banco: 'Itaú',
    ultimos_digitos: '2847',
    limite_total: 8000.00,
    limite_disponivel: 6800.00,
    saldo_devedor: 1200.00,
    proxima_fatura: {
      valor: 456.80,
      vencimento: new Date('2024-11-25'),
      dias_para_vencer: 13
    },
    cor_gradiente: 'from-blue-600 to-blue-800',
    tipo: 'credito',
    ativo: true
  },
  {
    id: 'santander_1',
    nome: 'Santander Mastercard Black',
    banco: 'Santander',
    ultimos_digitos: '9241',
    limite_total: 12000.00,
    limite_disponivel: 11250.00,
    saldo_devedor: 750.00,
    proxima_fatura: {
      valor: 189.90,
      vencimento: new Date('2024-12-05'),
      dias_para_vencer: 23
    },
    cor_gradiente: 'from-red-600 to-red-800',
    tipo: 'credito',
    ativo: true
  }
];

export const mockComprasParceladas: CompraParcelada[] = [
  // Notebook Dell - Cartão Nubank
  {
    id: 'compra_1',
    descricao: 'Notebook Dell Inspiron 15 5000',
    valor_total: 2400.00,
    numero_parcelas: 12,
    categoria: 'Tecnologia',
    data_compra: new Date('2024-01-15'),
    cartao_id: 'nubank_1',
    loja: 'Dell Store',
    tipo_compra: 'online',
    parcelas: [
      {
        numero_parcela: 1,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-02-10'),
        status: 'paga',
        paid_at: new Date('2024-02-09')
      },
      {
        numero_parcela: 2,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-03-10'),
        status: 'paga',
        paid_at: new Date('2024-03-08')
      },
      {
        numero_parcela: 3,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-04-10'),
        status: 'paga',
        paid_at: new Date('2024-04-09')
      },
      {
        numero_parcela: 4,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-05-10'),
        status: 'paga',
        paid_at: new Date('2024-05-07')
      },
      {
        numero_parcela: 5,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-06-10'),
        status: 'paga',
        paid_at: new Date('2024-06-08')
      },
      {
        numero_parcela: 6,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-07-10'),
        status: 'paga',
        paid_at: new Date('2024-07-09')
      },
      {
        numero_parcela: 7,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-08-10'),
        status: 'paga',
        paid_at: new Date('2024-08-12'),
        dias_em_atraso: 2,
        valor_com_juros: 208.00,
        valor_multa: 4.00
      },
      {
        numero_parcela: 8,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-09-10'),
        status: 'paga',
        paid_at: new Date('2024-09-09')
      },
      {
        numero_parcela: 9,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-10-10'),
        status: 'paga',
        paid_at: new Date('2024-10-08')
      },
      {
        numero_parcela: 10,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-11-10'),
        status: 'vencida',
        dias_em_atraso: 2,
        valor_com_juros: 208.00,
        valor_multa: 4.00
      },
      {
        numero_parcela: 11,
        valor_parcela: 200.00,
        data_vencimento: new Date('2024-12-10'),
        status: 'programada'
      },
      {
        numero_parcela: 12,
        valor_parcela: 200.00,
        data_vencimento: new Date('2025-01-10'),
        status: 'programada'
      }
    ]
  },
  
  // iPhone 15 - Cartão Itaú
  {
    id: 'compra_2',
    descricao: 'iPhone 15 Pro 128GB',
    valor_total: 2700.00,
    numero_parcelas: 6,
    categoria: 'Tecnologia',
    data_compra: new Date('2024-09-20'),
    cartao_id: 'itau_visa_1',
    loja: 'Apple Store',
    tipo_compra: 'presencial',
    parcelas: [
      {
        numero_parcela: 1,
        valor_parcela: 450.00,
        data_vencimento: new Date('2024-10-25'),
        status: 'paga',
        paid_at: new Date('2024-10-23')
      },
      {
        numero_parcela: 2,
        valor_parcela: 450.00,
        data_vencimento: new Date('2024-11-25'),
        status: 'pendente'
      },
      {
        numero_parcela: 3,
        valor_parcela: 450.00,
        data_vencimento: new Date('2024-12-25'),
        status: 'programada'
      },
      {
        numero_parcela: 4,
        valor_parcela: 450.00,
        data_vencimento: new Date('2025-01-25'),
        status: 'programada'
      },
      {
        numero_parcela: 5,
        valor_parcela: 450.00,
        data_vencimento: new Date('2025-02-25'),
        status: 'programada'
      },
      {
        numero_parcela: 6,
        valor_parcela: 450.00,
        data_vencimento: new Date('2025-03-25'),
        status: 'programada'
      }
    ]
  },

  // Tênis Nike - Cartão Nubank
  {
    id: 'compra_3',
    descricao: 'Tênis Nike Air Max 270',
    valor_total: 600.00,
    numero_parcelas: 4,
    categoria: 'Vestuário',
    data_compra: new Date('2024-10-05'),
    cartao_id: 'nubank_1',
    loja: 'Netshoes',
    tipo_compra: 'online',
    parcelas: [
      {
        numero_parcela: 1,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-11-10'),
        status: 'vencida',
        dias_em_atraso: 2,
        valor_com_juros: 156.00,
        valor_multa: 3.00
      },
      {
        numero_parcela: 2,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-12-10'),
        status: 'programada'
      },
      {
        numero_parcela: 3,
        valor_parcela: 150.00,
        data_vencimento: new Date('2025-01-10'),
        status: 'programada'
      },
      {
        numero_parcela: 4,
        valor_parcela: 150.00,
        data_vencimento: new Date('2025-02-10'),
        status: 'programada'
      }
    ]
  },

  // Smart TV Samsung - Cartão Santander
  {
    id: 'compra_4',
    descricao: 'Smart TV Samsung 55" 4K',
    valor_total: 1800.00,
    numero_parcelas: 10,
    categoria: 'Eletrônicos',
    data_compra: new Date('2024-08-10'),
    cartao_id: 'santander_1',
    loja: 'Magazine Luiza',
    tipo_compra: 'online',
    parcelas: [
      {
        numero_parcela: 1,
        valor_parcela: 180.00,
        data_vencimento: new Date('2024-09-05'),
        status: 'paga',
        paid_at: new Date('2024-09-03')
      },
      {
        numero_parcela: 2,
        valor_parcela: 180.00,
        data_vencimento: new Date('2024-10-05'),
        status: 'paga',
        paid_at: new Date('2024-10-04')
      },
      {
        numero_parcela: 3,
        valor_parcela: 180.00,
        data_vencimento: new Date('2024-11-05'),
        status: 'paga',
        paid_at: new Date('2024-11-03')
      },
      {
        numero_parcela: 4,
        valor_parcela: 180.00,
        data_vencimento: new Date('2024-12-05'),
        status: 'programada'
      },
      {
        numero_parcela: 5,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-01-05'),
        status: 'programada'
      },
      {
        numero_parcela: 6,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-02-05'),
        status: 'programada'
      },
      {
        numero_parcela: 7,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-03-05'),
        status: 'programada'
      },
      {
        numero_parcela: 8,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-04-05'),
        status: 'programada'
      },
      {
        numero_parcela: 9,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-05-05'),
        status: 'programada'
      },
      {
        numero_parcela: 10,
        valor_parcela: 180.00,
        data_vencimento: new Date('2025-06-05'),
        status: 'programada'
      }
    ]
  },

  // Sofá 3 lugares - Cartão Itaú
  {
    id: 'compra_5',
    descricao: 'Sofá 3 Lugares Retrátil',
    valor_total: 1200.00,
    numero_parcelas: 8,
    categoria: 'Casa',
    data_compra: new Date('2024-07-15'),
    cartao_id: 'itau_visa_1',
    loja: 'Casas Bahia',
    tipo_compra: 'presencial',
    parcelas: [
      {
        numero_parcela: 1,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-08-25'),
        status: 'paga',
        paid_at: new Date('2024-08-23')
      },
      {
        numero_parcela: 2,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-09-25'),
        status: 'paga',
        paid_at: new Date('2024-09-24')
      },
      {
        numero_parcela: 3,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-10-25'),
        status: 'paga',
        paid_at: new Date('2024-10-22')
      },
      {
        numero_parcela: 4,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-11-25'),
        status: 'pendente'
      },
      {
        numero_parcela: 5,
        valor_parcela: 150.00,
        data_vencimento: new Date('2024-12-25'),
        status: 'programada'
      },
      {
        numero_parcela: 6,
        valor_parcela: 150.00,
        data_vencimento: new Date('2025-01-25'),
        status: 'programada'
      },
      {
        numero_parcela: 7,
        valor_parcela: 150.00,
        data_vencimento: new Date('2025-02-25'),
        status: 'programada'
      },
      {
        numero_parcela: 8,
        valor_parcela: 150.00,
        data_vencimento: new Date('2025-03-25'),
        status: 'programada'
      }
    ]
  }
];
