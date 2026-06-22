import Dexie, { type EntityTable } from 'dexie';

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer' | 'lending' | 'loan_repayment';
  categoryId: string;
  note: string;
  date: number; // timestamp
  tags: string[];
  lendingId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense' | 'both';
  parentId: string | null;
  sortOrder: number;
  createdAt: number;
}

export interface Budget {
  id: string;
  categoryId: string | null;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  amount: number;
  startDate: number;
  endDate: number | null;
  createdAt: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  icon: string;
  color: string;
  targetAmount: number;
  currentAmount: number;
  deadline: number | null;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: number;
  updatedAt: number;
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  amount: number;
  date: number;
  note: string;
  createdAt: number;
}

export interface LendingRecord {
  id: string;
  borrowerName: string;
  amount: number;
  repaidAmount: number;
  date: number;
  dueDate: number | null;
  status: 'pending' | 'partial' | 'repaid';
  note: string;
  createdAt: number;
  updatedAt: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Settings {
  key: string;
  value: string;
}

class FinanceDB extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  budgets!: EntityTable<Budget, 'id'>;
  savingsGoals!: EntityTable<SavingsGoal, 'id'>;
  savingsContributions!: EntityTable<SavingsContribution, 'id'>;
  lendingRecords!: EntityTable<LendingRecord, 'id'>;
  tags!: EntityTable<Tag, 'id'>;
  settings!: EntityTable<Settings, 'key'>;

  constructor() {
    super('DananFinanceDB');

    this.version(1).stores({
      transactions: 'id, type, categoryId, date, [type+date], [categoryId+date], *tags',
      categories: 'id, name, type, parentId, sortOrder',
      budgets: 'id, categoryId, period, [categoryId+period], startDate',
      savingsGoals: 'id, name, status',
      savingsContributions: 'id, goalId, date, [goalId+date]',
      lendingRecords: 'id, borrowerName, status, dueDate',
      tags: 'id, name',
      settings: 'key',
    });
  }
}

export const db = new FinanceDB();
