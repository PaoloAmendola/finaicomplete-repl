import { 
  Transaction, 
  InsertTransaction,
  Account,
  InsertAccount,
  CreditCard,
  InsertCreditCard,
  Bill,
  InsertBill,
  FinancialGoal,
  InsertFinancialGoal,
  RecurringExpense,
  InsertRecurringExpense
} from "@shared/schema";
import { randomUUID } from "crypto";
import { 
  mockTransactions, 
  mockAccounts, 
  mockCreditCards, 
  mockBills, 
  mockFinancialGoals, 
  mockRecurringExpenses 
} from "../client/src/data/mock-data";

export interface IStorage {
  // Transactions
  getTransactions(): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<Transaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;

  // Accounts
  getAccounts(): Promise<Account[]>;
  getAccountById(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, account: Partial<Account>): Promise<Account | undefined>;

  // Credit Cards
  getCreditCards(): Promise<CreditCard[]>;
  getCreditCardById(id: string): Promise<CreditCard | undefined>;
  createCreditCard(card: InsertCreditCard): Promise<CreditCard>;
  updateCreditCard(id: string, card: Partial<CreditCard>): Promise<CreditCard | undefined>;

  // Bills
  getBills(): Promise<Bill[]>;
  getBillById(id: string): Promise<Bill | undefined>;
  createBill(bill: InsertBill): Promise<Bill>;
  updateBill(id: string, bill: Partial<Bill>): Promise<Bill | undefined>;

  // Financial Goals
  getFinancialGoals(): Promise<FinancialGoal[]>;
  getFinancialGoalById(id: string): Promise<FinancialGoal | undefined>;
  createFinancialGoal(goal: InsertFinancialGoal): Promise<FinancialGoal>;
  updateFinancialGoal(id: string, goal: Partial<FinancialGoal>): Promise<FinancialGoal | undefined>;

  // Recurring Expenses
  getRecurringExpenses(): Promise<RecurringExpense[]>;
  getRecurringExpenseById(id: string): Promise<RecurringExpense | undefined>;
  createRecurringExpense(expense: InsertRecurringExpense): Promise<RecurringExpense>;
  updateRecurringExpense(id: string, expense: Partial<RecurringExpense>): Promise<RecurringExpense | undefined>;
}

export class MemStorage implements IStorage {
  private transactions: Map<string, Transaction>;
  private accounts: Map<string, Account>;
  private creditCards: Map<string, CreditCard>;
  private bills: Map<string, Bill>;
  private financialGoals: Map<string, FinancialGoal>;
  private recurringExpenses: Map<string, RecurringExpense>;

  constructor() {
    this.transactions = new Map();
    this.accounts = new Map();
    this.creditCards = new Map();
    this.bills = new Map();
    this.financialGoals = new Map();
    this.recurringExpenses = new Map();

    // Initialize with mock data
    mockTransactions.forEach(transaction => this.transactions.set(transaction.id, transaction));
    mockAccounts.forEach(account => this.accounts.set(account.id, account));
    mockCreditCards.forEach(card => this.creditCards.set(card.id, card));
    mockBills.forEach(bill => this.bills.set(bill.id, bill));
    mockFinancialGoals.forEach(goal => this.financialGoals.set(goal.id, goal));
    mockRecurringExpenses.forEach(expense => this.recurringExpenses.set(expense.id, expense));
  }

  // Transactions
  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = { 
      ...insertTransaction, 
      id, 
      date: insertTransaction.date || new Date(),
      createdAt: new Date() 
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: string, updateData: Partial<Transaction>): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (transaction) {
      const updated = { ...transaction, ...updateData };
      this.transactions.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.transactions.delete(id);
  }

  // Accounts
  async getAccounts(): Promise<Account[]> {
    return Array.from(this.accounts.values()).filter(account => account.isActive);
  }

  async getAccountById(id: string): Promise<Account | undefined> {
    return this.accounts.get(id);
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const id = randomUUID();
    const account: Account = { 
      ...insertAccount, 
      id, 
      accountNumber: insertAccount.accountNumber || null,
      isActive: insertAccount.isActive ?? true
    };
    this.accounts.set(id, account);
    return account;
  }

  async updateAccount(id: string, updateData: Partial<Account>): Promise<Account | undefined> {
    const account = this.accounts.get(id);
    if (account) {
      const updated = { ...account, ...updateData };
      this.accounts.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Credit Cards
  async getCreditCards(): Promise<CreditCard[]> {
    return Array.from(this.creditCards.values()).filter(card => card.isActive);
  }

  async getCreditCardById(id: string): Promise<CreditCard | undefined> {
    return this.creditCards.get(id);
  }

  async createCreditCard(insertCard: InsertCreditCard): Promise<CreditCard> {
    const id = randomUUID();
    const card: CreditCard = { 
      ...insertCard, 
      id,
      isActive: insertCard.isActive ?? true
    };
    this.creditCards.set(id, card);
    return card;
  }

  async updateCreditCard(id: string, updateData: Partial<CreditCard>): Promise<CreditCard | undefined> {
    const card = this.creditCards.get(id);
    if (card) {
      const updated = { ...card, ...updateData };
      this.creditCards.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Bills
  async getBills(): Promise<Bill[]> {
    return Array.from(this.bills.values()).sort((a, b) => 
      new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    );
  }

  async getBillById(id: string): Promise<Bill | undefined> {
    return this.bills.get(id);
  }

  async createBill(insertBill: InsertBill): Promise<Bill> {
    const id = randomUUID();
    const bill: Bill = { 
      ...insertBill, 
      id,
      isRecurring: insertBill.isRecurring ?? false
    };
    this.bills.set(id, bill);
    return bill;
  }

  async updateBill(id: string, updateData: Partial<Bill>): Promise<Bill | undefined> {
    const bill = this.bills.get(id);
    if (bill) {
      const updated = { ...bill, ...updateData };
      this.bills.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Financial Goals
  async getFinancialGoals(): Promise<FinancialGoal[]> {
    return Array.from(this.financialGoals.values()).filter(goal => goal.isActive);
  }

  async getFinancialGoalById(id: string): Promise<FinancialGoal | undefined> {
    return this.financialGoals.get(id);
  }

  async createFinancialGoal(insertGoal: InsertFinancialGoal): Promise<FinancialGoal> {
    const id = randomUUID();
    const goal: FinancialGoal = { 
      ...insertGoal, 
      id, 
      isActive: insertGoal.isActive ?? true,
      currentAmount: insertGoal.currentAmount || '0',
      deadline: insertGoal.deadline || null,
      createdAt: new Date() 
    };
    this.financialGoals.set(id, goal);
    return goal;
  }

  async updateFinancialGoal(id: string, updateData: Partial<FinancialGoal>): Promise<FinancialGoal | undefined> {
    const goal = this.financialGoals.get(id);
    if (goal) {
      const updated = { ...goal, ...updateData };
      this.financialGoals.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Recurring Expenses
  async getRecurringExpenses(): Promise<RecurringExpense[]> {
    return Array.from(this.recurringExpenses.values()).filter(expense => expense.isActive);
  }

  async getRecurringExpenseById(id: string): Promise<RecurringExpense | undefined> {
    return this.recurringExpenses.get(id);
  }

  async createRecurringExpense(insertExpense: InsertRecurringExpense): Promise<RecurringExpense> {
    const id = randomUUID();
    const expense: RecurringExpense = { 
      ...insertExpense, 
      id,
      isActive: insertExpense.isActive ?? true
    };
    this.recurringExpenses.set(id, expense);
    return expense;
  }

  async updateRecurringExpense(id: string, updateData: Partial<RecurringExpense>): Promise<RecurringExpense | undefined> {
    const expense = this.recurringExpenses.get(id);
    if (expense) {
      const updated = { ...expense, ...updateData };
      this.recurringExpenses.set(id, updated);
      return updated;
    }
    return undefined;
  }
}

export const storage = new MemStorage();
