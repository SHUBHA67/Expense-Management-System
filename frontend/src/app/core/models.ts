export type TransactionType = 'INCOME' | 'EXPENSE';
export type BudgetStatus = 'OK' | 'WARNING' | 'EXCEEDED';

export interface User { id: number; fullName: string; email: string; }
export interface AuthResponse { token: string; user: User; }

export interface Category { id: number; name: string; type: TransactionType; predefined: boolean; }

export interface Transaction {
  id: number;
  categoryId: number;
  categoryName: string;
  amount: number;
  transactionType: TransactionType;
  description: string | null;
  transactionDate: string;
}
export interface TransactionRequest {
  categoryId: number;
  amount: number;
  description: string;
  transactionDate: string;
}
export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Budget {
  id: number;
  categoryId: number | null;
  categoryName: string;
  month: string;
  amount: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: BudgetStatus;
}

export interface CategoryTotal { categoryId: number; categoryName: string; total: number; }
export interface MonthlySummary { month: string; income: number; expense: number; savings: number; }

export interface Dashboard {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  availableBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  recentTransactions: Transaction[];
  expenseByCategory: CategoryTotal[];
  incomeVsExpense: MonthlySummary[];
}

export interface Report {
  from: string;
  to: string;
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  expenseByCategory: CategoryTotal[];
  months: MonthlySummary[];
}
