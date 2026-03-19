import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Budget, SavingsGoal, UserProfile } from '../types';

const KEYS = {
  TRANSACTIONS: 'vault_transactions',
  BUDGETS: 'vault_budgets',
  GOALS: 'vault_goals',
  PROFILE: 'vault_profile',
  ONBOARDED: 'vault_onboarded',
};

// ─── ONBOARDING ──────────────────────────────────────────────────────────────
export const setOnboarded = async (): Promise<void> => {
  await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
};

export const getOnboarded = async (): Promise<boolean> => {
  const val = await AsyncStorage.getItem(KEYS.ONBOARDED);
  return val === 'true';
};

// ─── PROFILE ─────────────────────────────────────────────────────────────────
export const saveProfile = async (profile: UserProfile): Promise<void> => {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
};

export const getProfile = async (): Promise<UserProfile | null> => {
  const data = await AsyncStorage.getItem(KEYS.PROFILE);
  return data ? JSON.parse(data) : null;
};

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
export const getTransactions = async (): Promise<Transaction[]> => {
  const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  return data ? JSON.parse(data) : [];
};

export const saveTransaction = async (transaction: Transaction): Promise<void> => {
  const existing = await getTransactions();
  const updated = [transaction, ...existing];
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
};

export const deleteTransaction = async (id: string): Promise<void> => {
  const existing = await getTransactions();
  const updated = existing.filter((t) => t.id !== id);
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(updated));
};

// ─── BUDGETS ──────────────────────────────────────────────────────────────────
export const getBudgets = async (): Promise<Budget[]> => {
  const data = await AsyncStorage.getItem(KEYS.BUDGETS);
  return data ? JSON.parse(data) : [];
};

export const saveBudget = async (budget: Budget): Promise<void> => {
  const existing = await getBudgets();
  const index = existing.findIndex((b) => b.id === budget.id);
  if (index >= 0) {
    existing[index] = budget;
  } else {
    existing.push(budget);
  }
  await AsyncStorage.setItem(KEYS.BUDGETS, JSON.stringify(existing));
};

export const deleteBudget = async (id: string): Promise<void> => {
  const existing = await getBudgets();
  const updated = existing.filter((b) => b.id !== id);
  await AsyncStorage.setItem(KEYS.BUDGETS, JSON.stringify(updated));
};

// Called automatically when an expense is saved
export const updateBudgetSpent = async (
  category: string,
  amount: number,
  month: string
): Promise<void> => {
  const existing = await getBudgets();
  const index = existing.findIndex(
    (b) => b.category === category && b.month === month
  );
  if (index >= 0) {
    existing[index].spent = existing[index].spent + amount;
    await AsyncStorage.setItem(KEYS.BUDGETS, JSON.stringify(existing));
  }
};

// ─── GOALS ────────────────────────────────────────────────────────────────────
export const getGoals = async (): Promise<SavingsGoal[]> => {
  const data = await AsyncStorage.getItem(KEYS.GOALS);
  return data ? JSON.parse(data) : [];
};

export const saveGoal = async (goal: SavingsGoal): Promise<void> => {
  const existing = await getGoals();
  const index = existing.findIndex((g) => g.id === goal.id);
  if (index >= 0) {
    existing[index] = goal;
  } else {
    existing.push(goal);
  }
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(existing));
};

export const deleteGoal = async (id: string): Promise<void> => {
  const existing = await getGoals();
  const updated = existing.filter((g) => g.id !== id);
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(updated));
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const getCurrentMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const formatCurrency = (amount: number): string => {
  return `₦${amount.toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// Groups transactions by Today / Yesterday / This Week / Earlier
export const groupTransactionsByDate = (
  transactions: Transaction[]
): { title: string; data: Transaction[] }[] => {
  const groups: Record<string, Transaction[]> = {};
  const now = new Date();
  const today = toDateStr(now);
  const yesterday = toDateStr(new Date(now.getTime() - 86400000));
  const weekAgo = new Date(now.getTime() - 7 * 86400000);

  transactions.forEach((tx) => {
    const txDate = toDateStr(new Date(tx.date));
    let label: string;
    if (txDate === today) label = 'Today';
    else if (txDate === yesterday) label = 'Yesterday';
    else if (new Date(tx.date) >= weekAgo) label = 'This Week';
    else label = 'Earlier';
    if (!groups[label]) groups[label] = [];
    groups[label].push(tx);
  });

  const order = ['Today', 'Yesterday', 'This Week', 'Earlier'];
  return order
    .filter((key) => groups[key])
    .map((key) => ({ title: key, data: groups[key] }));
};

function toDateStr(date: Date): string {
  return date.toISOString().split('T')[0];
}