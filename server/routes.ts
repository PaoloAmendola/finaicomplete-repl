import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertTransactionSchema,
  insertAccountSchema,
  insertCreditCardSchema,
  insertBillSchema,
  insertFinancialGoalSchema,
  insertRecurringExpenseSchema
} from "@shared/schema";
import { z } from "zod";
import { financialAI } from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Transactions routes
  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.get("/api/transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getTransactionById(req.params.id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transaction" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(validatedData);
      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  app.put("/api/transactions/:id", async (req, res) => {
    try {
      const partialSchema = insertTransactionSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const transaction = await storage.updateTransaction(req.params.id, validatedData);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid transaction data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update transaction" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTransaction(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  // Accounts routes
  app.get("/api/accounts", async (req, res) => {
    try {
      const accounts = await storage.getAccounts();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.get("/api/accounts/:id", async (req, res) => {
    try {
      const account = await storage.getAccountById(req.params.id);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch account" });
    }
  });

  app.post("/api/accounts", async (req, res) => {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const account = await storage.createAccount(validatedData);
      res.status(201).json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid account data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.put("/api/accounts/:id", async (req, res) => {
    try {
      const partialSchema = insertAccountSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const account = await storage.updateAccount(req.params.id, validatedData);
      if (!account) {
        return res.status(404).json({ error: "Account not found" });
      }
      res.json(account);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid account data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update account" });
    }
  });

  // Credit Cards routes
  app.get("/api/credit-cards", async (req, res) => {
    try {
      const cards = await storage.getCreditCards();
      res.json(cards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch credit cards" });
    }
  });

  app.get("/api/credit-cards/:id", async (req, res) => {
    try {
      const card = await storage.getCreditCardById(req.params.id);
      if (!card) {
        return res.status(404).json({ error: "Credit card not found" });
      }
      res.json(card);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch credit card" });
    }
  });

  app.post("/api/credit-cards", async (req, res) => {
    try {
      const validatedData = insertCreditCardSchema.parse(req.body);
      const card = await storage.createCreditCard(validatedData);
      res.status(201).json(card);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid credit card data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create credit card" });
    }
  });

  app.put("/api/credit-cards/:id", async (req, res) => {
    try {
      const partialSchema = insertCreditCardSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const card = await storage.updateCreditCard(req.params.id, validatedData);
      if (!card) {
        return res.status(404).json({ error: "Credit card not found" });
      }
      res.json(card);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid credit card data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update credit card" });
    }
  });

  // Bills routes
  app.get("/api/bills", async (req, res) => {
    try {
      const bills = await storage.getBills();
      res.json(bills);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bills" });
    }
  });

  app.get("/api/bills/:id", async (req, res) => {
    try {
      const bill = await storage.getBillById(req.params.id);
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      res.json(bill);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bill" });
    }
  });

  app.post("/api/bills", async (req, res) => {
    try {
      const validatedData = insertBillSchema.parse(req.body);
      const bill = await storage.createBill(validatedData);
      res.status(201).json(bill);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bill data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create bill" });
    }
  });

  app.put("/api/bills/:id", async (req, res) => {
    try {
      const partialSchema = insertBillSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const bill = await storage.updateBill(req.params.id, validatedData);
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      res.json(bill);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bill data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update bill" });
    }
  });

  // Financial Goals routes
  app.get("/api/financial-goals", async (req, res) => {
    try {
      const goals = await storage.getFinancialGoals();
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch financial goals" });
    }
  });

  app.get("/api/financial-goals/:id", async (req, res) => {
    try {
      const goal = await storage.getFinancialGoalById(req.params.id);
      if (!goal) {
        return res.status(404).json({ error: "Financial goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch financial goal" });
    }
  });

  app.post("/api/financial-goals", async (req, res) => {
    try {
      const validatedData = insertFinancialGoalSchema.parse(req.body);
      const goal = await storage.createFinancialGoal(validatedData);
      res.status(201).json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid financial goal data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create financial goal" });
    }
  });

  app.put("/api/financial-goals/:id", async (req, res) => {
    try {
      const partialSchema = insertFinancialGoalSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const goal = await storage.updateFinancialGoal(req.params.id, validatedData);
      if (!goal) {
        return res.status(404).json({ error: "Financial goal not found" });
      }
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid financial goal data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update financial goal" });
    }
  });

  // Recurring Expenses routes
  app.get("/api/recurring-expenses", async (req, res) => {
    try {
      const expenses = await storage.getRecurringExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recurring expenses" });
    }
  });

  app.get("/api/recurring-expenses/:id", async (req, res) => {
    try {
      const expense = await storage.getRecurringExpenseById(req.params.id);
      if (!expense) {
        return res.status(404).json({ error: "Recurring expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recurring expense" });
    }
  });

  app.post("/api/recurring-expenses", async (req, res) => {
    try {
      const validatedData = insertRecurringExpenseSchema.parse(req.body);
      const expense = await storage.createRecurringExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid recurring expense data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create recurring expense" });
    }
  });

  app.put("/api/recurring-expenses/:id", async (req, res) => {
    try {
      const partialSchema = insertRecurringExpenseSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const expense = await storage.updateRecurringExpense(req.params.id, validatedData);
      if (!expense) {
        return res.status(404).json({ error: "Recurring expense not found" });
      }
      res.json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid recurring expense data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update recurring expense" });
    }
  });

  // Dashboard summary route
  app.get("/api/dashboard/summary", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      const accounts = await storage.getAccounts();
      const goals = await storage.getFinancialGoals();
      
      // Calculate totals
      const totalBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
      
      // Current month calculations
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
      });
      
      const monthlyIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        
      const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      res.json({
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        monthlySavings: monthlyIncome - monthlyExpenses,
        savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0,
        activeGoalsCount: goals.length,
        accountsCount: accounts.length
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard summary" });
    }
  });

  // Chart data routes
  app.get("/api/charts/monthly", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      const months = [];
      
      // Get last 6 months of data
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        
        const monthTransactions = transactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate.getMonth() === date.getMonth() && 
                 transactionDate.getFullYear() === date.getFullYear();
        });
        
        const receitas = monthTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + parseFloat(t.amount), 0);
          
        const gastos = monthTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
        
        months.push({
          month: date.toLocaleDateString('pt-BR', { month: 'short' }),
          receitas: Math.round(receitas),
          gastos: Math.round(gastos)
        });
      }
      
      res.json(months);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch monthly chart data" });
    }
  });

  app.get("/api/charts/expenses-by-category", async (req, res) => {
    try {
      const transactions = await storage.getTransactions();
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyExpenses = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return t.type === 'expense' && 
               transactionDate.getMonth() === currentMonth && 
               transactionDate.getFullYear() === currentYear;
      });
      
      const categoryTotals: { [key: string]: number } = {};
      let totalExpenses = 0;
      
      monthlyExpenses.forEach(t => {
        const amount = Math.abs(parseFloat(t.amount));
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + amount;
        totalExpenses += amount;
      });
      
      const categoryData = Object.entries(categoryTotals).map(([name, amount]) => ({
        name,
        value: Math.round((amount / totalExpenses) * 100),
        amount: Math.round(amount),
        color: getCategoryColor(name)
      }));
      
      res.json(categoryData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expense category data" });
    }
  });

  // AI Chat routes
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Gather current financial data
      const transactions = await storage.getTransactions();
      const accounts = await storage.getAccounts();
      const bills = await storage.getBills();
      const goals = await storage.getFinancialGoals();
      const creditCards = await storage.getCreditCards();

      const currentBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
      });
      
      const monthlyIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        
      const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      const financialData = {
        currentBalance,
        monthlyIncome,
        monthlyExpenses,
        transactions: monthlyTransactions,
        bills,
        goals,
        creditCards
      };

      const aiResponse = await financialAI.analyzeFinances({
        userMessage: message,
        financialData
      });

      res.json(aiResponse);
    } catch (error) {
      console.error('Erro no chat AI:', error);
      res.status(500).json({ 
        error: "Erro interno no processamento",
        message: "Desculpe, estou enfrentando dificuldades técnicas. Tente novamente em alguns instantes.",
        suggestions: ["Como está meu mês?", "Quanto posso gastar hoje?", "Ver minhas metas"],
        confidence: 0
      });
    }
  });

  app.post("/api/ai/spending-capacity", async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || typeof amount !== 'number') {
        return res.status(400).json({ error: "Amount is required" });
      }

      const accounts = await storage.getAccounts();
      const transactions = await storage.getTransactions();
      
      const currentBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
      });
      
      const monthlyIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        
      const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      const financialData = {
        currentBalance,
        monthlyIncome,
        monthlyExpenses
      };

      const aiResponse = await financialAI.analyzeSpendingCapacity(amount, financialData);
      res.json(aiResponse);
    } catch (error) {
      console.error('Erro na análise de capacidade de gasto:', error);
      res.status(500).json({ 
        error: "Erro interno no processamento",
        message: "Não consegui analisar sua capacidade de gasto no momento.",
        confidence: 0
      });
    }
  });

  app.get("/api/ai/monthly-insight", async (req, res) => {
    try {
      const accounts = await storage.getAccounts();
      const transactions = await storage.getTransactions();
      
      const currentBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
      });
      
      const monthlyIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        
      const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      const financialData = {
        currentBalance,
        monthlyIncome,
        monthlyExpenses
      };

      const aiResponse = await financialAI.generateMonthlyInsight(financialData);
      res.json(aiResponse);
    } catch (error) {
      console.error('Erro na geração de insights:', error);
      res.status(500).json({ 
        error: "Erro interno no processamento",
        message: "Não consegui gerar insights no momento.",
        confidence: 0
      });
    }
  });

  // AI Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Get financial context for AI
      const [transactions, bills] = await Promise.all([
        storage.getTransactions(),
        storage.getBills()
      ]);
      const cards = []; // Mock cards for now

      const contextData = {
        transactions: transactions.slice(0, 10),
        bills: bills.filter((b: any) => b.status !== 'paid'),
        cards: cards,
        totalBalance: transactions.reduce((acc: number, t: any) => 
          acc + (t.type === 'income' ? parseFloat(t.amount) : -parseFloat(t.amount)), 0),
        monthlyExpenses: transactions
          .filter((t: any) => t.type === 'expense')
          .reduce((acc: number, t: any) => acc + parseFloat(t.amount), 0)
      };

      // Use the existing financialAI service
      const financialData = {
        currentBalance: contextData.totalBalance,
        monthlyIncome: contextData.totalBalance > 0 ? contextData.monthlyExpenses + 500 : contextData.monthlyExpenses - 200,
        monthlyExpenses: contextData.monthlyExpenses,
        transactions: contextData.transactions,
        bills: contextData.bills,
        goals: [],
        creditCards: contextData.cards
      };

      const aiResponse = await financialAI.analyzeFinances({
        userMessage: message,
        financialData: financialData
      });
      
      res.json({
        content: aiResponse.message || "Desculpe, não consegui processar sua pergunta adequadamente.",
        suggestions: aiResponse.suggestions || [
          "Como está minha situação financeira?",
          "Dicas para economizar mais?",
          "Analisar meus gastos",
          "Estratégias de investimento"
        ],
        data: { insights: aiResponse.insights, actions: aiResponse.actions }
      });

    } catch (error) {
      console.error('Erro no chat AI:', error);
      res.status(500).json({ 
        error: "Erro interno no processamento",
        content: "Desculpe, houve um problema ao processar sua mensagem. Tente novamente.",
        suggestions: [
          "Como está minha situação financeira?",
          "Dicas para economizar?",
          "Analisar gastos",
          "Sugestões de investimento"
        ],
        data: {}
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function getCategoryColor(category: string): string {
  const colors: { [key: string]: string } = {
    "Alimentação": "#ff6b6b",
    "Transporte": "#4a9eff", 
    "Moradia": "#ffeb3b",
    "Saúde": "#00ff88",
    "Entretenimento": "#ff9500",
    "Compras": "#8b5cf6",
    "Utilities": "#ffeb3b",
    "Educação": "#00ff88",
    "Seguros": "#ff9500",
    "Serviços": "#8b5cf6"
  };
  
  return colors[category] || "#888888";
}
