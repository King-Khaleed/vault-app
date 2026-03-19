export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Bills'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Education'
  | 'Others'
  | 'Salary'
  | 'Freelance'
  | 'Business'
  | 'Investment';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  note: string;
  date: string;
}

export interface Budget {
  id: string;
  category: Category;
  limit: number;
  spent: number;
  month: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  emoji: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  monthlyIncome: number;
}